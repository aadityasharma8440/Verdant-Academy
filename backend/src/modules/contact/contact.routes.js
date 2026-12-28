const express = require("express");
const mongoose = require("mongoose");
const ContactMessage = require("../../models/ContactMessage.model");
const PlatformSetting = require("../../models/PlatformSetting.model");
const User = require("../../models/User.model");
const emailService = require("../../services/email.service");
const notificationsService = require("../notifications/notifications.service");
const env = require("../../config/env.config");
const ApiResponse = require("../../utils/apiResponse");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate.middleware");
const { authorize } = require("../../middleware/authorize.middleware");
const { USER_ROLES } = require("../../config/constants.config");

const router = express.Router();

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * POST /api/v1/contact
 * Public endpoint: saves inquiry in MongoDB, emails admin support Gmail, and creates admin notification
 */
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const fullName = String(req.body?.fullName || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const subject = String(req.body?.subject || "").trim();
    const message = String(req.body?.message || "").trim();

    if (fullName.length < 2) {
      throw ApiError.badRequest("Please enter your full name (at least 2 characters).");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw ApiError.badRequest("Please enter a valid email address.");
    }
    if (subject.length < 3) {
      throw ApiError.badRequest("Please enter a subject (at least 3 characters).");
    }
    if (message.length < 10) {
      throw ApiError.badRequest("Please enter a message (at least 10 characters).");
    }

    const saved = await ContactMessage.create({
      fullName: fullName.slice(0, 120),
      email: email.slice(0, 160),
      subject: subject.slice(0, 200),
      message: message.slice(0, 4000),
    });

    // Resolve recipient email: Admin-configured supportEmail -> GMAIL_USER fallback
    const settingsDoc = await PlatformSetting.findOne({ key: "global" }).lean();
    const supportRecipient =
      (settingsDoc?.supportEmail && settingsDoc.supportEmail.includes("@")
        ? settingsDoc.supportEmail.trim()
        : "") ||
      env.GMAIL_USER ||
      "";

    if (supportRecipient) {
      const safeName = escapeHtml(fullName);
      const safeEmail = escapeHtml(email);
      const safeSubject = escapeHtml(subject);
      const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");

      emailService
        .sendEmail({
          to: supportRecipient,
          subject: `[CoreCraft Contact] ${subject}`,
          text: `New contact message from ${fullName} <${email}>\n\nSubject: ${subject}\n\n${message}`,
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;background:#ffffff;">
              <div style="background:#2F4835;color:#ffffff;padding:20px 24px;">
                <h2 style="margin:0;font-size:18px;">New Contact Inquiry</h2>
                <p style="margin:4px 0 0;font-size:13px;color:#C3D39A;">Submitted via CoreCraft Contact Form</p>
              </div>
              <div style="padding:24px;color:#1F2937;font-size:14px;line-height:1.6;">
                <p style="margin:0 0 8px;"><strong>From:</strong> ${safeName} (&lt;<a href="mailto:${safeEmail}" style="color:#6B8F71;">${safeEmail}</a>&gt;)</p>
                <p style="margin:0 0 16px;"><strong>Subject:</strong> ${safeSubject}</p>
                <div style="background:#F9FAF9;border:1px solid #D5E1D7;border-radius:8px;padding:16px;color:#374151;">
                  ${safeMessage}
                </div>
                <p style="margin:20px 0 0;font-size:12px;color:#6B7280;">
                  Reply directly to <a href="mailto:${safeEmail}" style="color:#6B8F71;">${safeEmail}</a> to respond to this inquiry.
                </p>
              </div>
            </div>
          `,
        })
        .catch((err) => {
          console.warn("[CONTACT] Failed to dispatch contact email:", err.message);
        });
    }

    // Notify admins in-app + email asynchronously so SMTP latency never blocks the response
    User.find({ role: USER_ROLES.ADMIN })
      .lean()
      .then((admins) =>
        Promise.allSettled(
          admins.map((admin) =>
            notificationsService.sendNotification({
              recipient: admin._id,
              recipientEmail: admin.email,
              recipientName: admin.name,
              title: `New Contact Message: ${subject}`,
              message: `${fullName} (${email}) sent: ${message.slice(0, 140)}${message.length > 140 ? "..." : ""}`,
              type: "info",
              href: "/admin/support?tab=inquiries",
            })
          )
        )
      )
      .catch((err) => {
        console.warn("[CONTACT] Failed to notify admins:", err.message);
      });

    return ApiResponse.success(
      res,
      201,
      "Your message has been sent successfully! Our team will get back to you soon.",
      { id: saved._id, createdAt: saved.createdAt }
    );
  })
);

/**
 * GET /api/v1/contact
 * Admin only: list submitted contact messages
 */
router.get(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const items = await ContactMessage.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return ApiResponse.success(
      res,
      200,
      "Contact messages retrieved successfully.",
      items
    );
  })
);

/**
 * PATCH /api/v1/contact/:id/status
 * Admin only: update status of a guest contact message (new, read, replied)
 */
router.patch(
  "/:id/status",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid contact message ID.");
    }
    const status = String(req.body?.status || "").trim().toLowerCase();
    if (!["new", "read", "replied"].includes(status)) {
      throw ApiError.badRequest("Invalid status. Allowed: new, read, replied.");
    }
    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();
    if (!updated) {
      throw ApiError.notFound("Contact message not found.");
    }
    return ApiResponse.success(
      res,
      200,
      "Contact message status updated.",
      updated
    );
  })
);

/**
 * DELETE /api/v1/contact/:id
 * Admin only: delete a guest contact message
 */
router.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw ApiError.badRequest("Invalid contact message ID.");
    }
    const deleted = await ContactMessage.findByIdAndDelete(id).lean();
    if (!deleted) {
      throw ApiError.notFound("Contact message not found.");
    }
    return ApiResponse.success(
      res,
      200,
      "Contact message deleted successfully.",
      { id: deleted._id }
    );
  })
);

module.exports = router;
