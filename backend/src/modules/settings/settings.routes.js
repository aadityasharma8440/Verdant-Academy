const express = require("express");
const PlatformSetting = require("../../models/PlatformSetting.model");
const ApiResponse = require("../../utils/apiResponse");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const authenticate = require("../../middleware/authenticate.middleware");
const { authorize } = require("../../middleware/authorize.middleware");
const { USER_ROLES } = require("../../config/constants.config");

const router = express.Router();

const DEFAULT_PUBLIC_SETTINGS = {
  supportEmail: "support@corecraft.example",
  contactPhone: "+1 (415) 555-0194",
  contactHours: "Monday – Friday, 9:00 AM – 5:30 PM PT",
  address: "420 Evergreen Commons, Suite 300\nPortland, OR 97205, United States",
  responseTimeNote:
    "We respond to learner inquiries within one business day and instructor partnership notes within 48 hours.",
};

function serializePublicSettings(doc) {
  if (!doc) return { ...DEFAULT_PUBLIC_SETTINGS };
  return {
    supportEmail: doc.supportEmail ?? DEFAULT_PUBLIC_SETTINGS.supportEmail,
    contactPhone: doc.contactPhone ?? DEFAULT_PUBLIC_SETTINGS.contactPhone,
    contactHours: doc.contactHours ?? DEFAULT_PUBLIC_SETTINGS.contactHours,
    address: doc.address ?? DEFAULT_PUBLIC_SETTINGS.address,
    responseTimeNote: doc.responseTimeNote ?? DEFAULT_PUBLIC_SETTINGS.responseTimeNote,
    updatedAt: doc.updatedAt || null,
  };
}

/**
 * GET /api/v1/settings/public
 * Public contact & display settings for the website
 */
router.get(
  "/public",
  asyncHandler(async (req, res) => {
    const doc = await PlatformSetting.findOne({ key: "global" }).lean();
    return ApiResponse.success(
      res,
      200,
      "Public platform settings retrieved successfully.",
      serializePublicSettings(doc)
    );
  })
);

/**
 * PATCH /api/v1/settings
 * Admin only: update public contact details
 */
router.patch(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const update = {};

    if (body.supportEmail !== undefined) {
      const email = String(body.supportEmail).trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw ApiError.badRequest("Please provide a valid support email address.");
      }
      update.supportEmail = email;
    }

    if (body.contactPhone !== undefined) {
      update.contactPhone = String(body.contactPhone).trim().slice(0, 60);
    }

    if (body.contactHours !== undefined) {
      update.contactHours = String(body.contactHours).trim().slice(0, 120);
    }

    if (body.address !== undefined) {
      update.address = String(body.address).trim().slice(0, 400);
    }

    if (body.responseTimeNote !== undefined) {
      update.responseTimeNote = String(body.responseTimeNote).trim().slice(0, 300);
    }

    update.updatedBy = req.user._id;

    const doc = await PlatformSetting.findOneAndUpdate(
      { key: "global" },
      { $set: update, $setOnInsert: { key: "global" } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return ApiResponse.success(
      res,
      200,
      "Platform contact settings updated successfully.",
      serializePublicSettings(doc)
    );
  })
);

module.exports = router;
