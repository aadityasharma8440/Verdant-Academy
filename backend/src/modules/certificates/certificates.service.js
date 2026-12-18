const crypto = require("crypto");
const mongoose = require("mongoose");
const Certificate = require("../../models/Certificate.model");
const Enrollment = require("../../models/Enrollment.model");
const Progress = require("../../models/Progress.model");
const Course = require("../../models/Course.model");
const User = require("../../models/User.model");
const ClassroomQuiz = require("../../models/ClassroomQuiz.model");
const QuizAttempt = require("../../models/QuizAttempt.model");
const notificationsService = require("../notifications/notifications.service");
const env = require("../../config/env.config");
const logger = require("../../utils/logger");
const ApiError = require("../../utils/apiError");
const { USER_ROLES } = require("../../config/constants.config");
const { generateCertificatePdfBuffer } = require("../../pdf/certificatePdf");

function generateUniqueCertNumber() {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CERT-${year}-${rand}`;
}

/**
 * Generate Certificate of Completion
 * Checks that the course is 100% completed
 */
async function generateCertificate(studentId, courseId) {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw ApiError.badRequest(`Invalid course ID format: '${courseId}'`);
  }

  // 1. Check enrollment
  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
  });

  if (!enrollment || enrollment.status === "cancelled") {
    throw ApiError.badRequest("You must be enrolled in this course to earn a certificate");
  }

  // 2. Check course completion (progress must be 100%)
  const progress = await Progress.findOne({
    student: studentId,
    course: courseId,
  });

  const isCompleted =
    enrollment.status === "completed" ||
    (progress && (progress.isCompleted || progress.percent === 100));

  if (!isCompleted) {
    throw ApiError.badRequest(
      "Course must be 100% completed before a Certificate of Completion can be issued"
    );
  }

  // 2.5 Check 70% pass requirement on course Certificate Exam (if instructor published a quiz)
  const certQuiz = await ClassroomQuiz.findOne({
    course: courseId,
    status: "published",
  })
    .sort({ isCertificateExam: -1, createdAt: -1 })
    .lean();

  if (certQuiz) {
    const passedAttempt = await QuizAttempt.findOne({
      course: courseId,
      quiz: certQuiz._id,
      student: studentId,
      status: { $in: ["submitted", "auto_submitted"] },
      percentage: { $gte: 70 },
    }).lean();

    if (!passedAttempt) {
      throw ApiError.badRequest(
        `You must pass "${certQuiz.title}" with at least 70% to earn your Certificate of Completion.`
      );
    }
  }

  // 3. Idempotency: Return existing certificate if already generated
  const existingCert = await Certificate.findOne({
    student: studentId,
    course: courseId,
  });

  if (existingCert) {
    return existingCert;
  }

  // 4. Fetch details for certificate snapshot
  const [student, course] = await Promise.all([
    User.findById(studentId).select("name"),
    Course.findById(courseId).populate("instructor", "name"),
  ]);

  if (!student || !course) {
    throw ApiError.notFound("Student or Course record not found");
  }

  const certificateNumber = generateUniqueCertNumber();
  const instructorName = course.instructor?.name || "CoreCraft Faculty";

  const certificate = new Certificate({
    certificateNumber,
    student: studentId,
    studentName: student.name,
    course: courseId,
    courseTitle: course.title,
    instructor: course.instructor?._id || course.instructor,
    instructorName,
    issuedAt: new Date(),
    verificationUrl: `/api/v1/certificates/verify/${certificateNumber}`,
    status: "valid",
  });

  await certificate.save();

  // Dual notification (In-App + Email) for certificate issuance
  const frontendUrl = env.FRONTEND_URL || "http://localhost:3000";
  notificationsService.sendNotification({
    recipient: studentId,
    recipientName: student.name,
    title: "Certificate Issued! 🎓",
    message: `Congratulations! You have completed "${course.title}" and earned your Certificate of Completion (${certificateNumber}).`,
    type: "success",
    href: "/certificates",
    actionUrl: `${frontendUrl}/certificates`,
    actionText: "View Certificate",
  }).catch((err) => {
    logger.warn(`Failed to dispatch certificate notification: ${err.message}`);
  });

  return certificate;
}

/**
 * Student: Get all earned certificates
 */
async function getMyCertificates(studentId) {
  const certificates = await Certificate.find({
    student: studentId,
    status: "valid",
  })
    .sort({ issuedAt: -1 })
    .lean();

  return certificates;
}

/**
 * Get certificate by ID (Student owner or Admin)
 */
async function getCertificateById(certId, currentUser) {
  if (!mongoose.Types.ObjectId.isValid(certId)) {
    throw ApiError.badRequest(`Invalid certificate ID format: '${certId}'`);
  }

  const certificate = await Certificate.findById(certId);
  if (!certificate) {
    throw ApiError.notFound("Certificate not found");
  }

  if (
    currentUser.role !== USER_ROLES.ADMIN &&
    certificate.student.toString() !== currentUser._id.toString()
  ) {
    throw ApiError.forbidden("You do not have permission to view this certificate");
  }

  return certificate;
}

/**
 * Generate PDF buffer for download
 */
async function getCertificatePdf(certId, currentUser) {
  const cert = await getCertificateById(certId, currentUser);

  const pdfBuffer = generateCertificatePdfBuffer({
    certificateNumber: cert.certificateNumber,
    studentName: cert.studentName,
    courseTitle: cert.courseTitle,
    instructorName: cert.instructorName,
    issuedAt: cert.issuedAt,
  });

  return {
    buffer: pdfBuffer,
    filename: `CoreCraft_Certificate_${cert.certificateNumber}.pdf`,
  };
}

/**
 * Public: Verify certificate by certificate number
 * Returns only safe, intended public verification data
 */
async function verifyCertificatePublic(certificateNumber) {
  const normalized = certificateNumber.trim().toUpperCase();

  const cert = await Certificate.findOne({
    certificateNumber: normalized,
  });

  if (!cert) {
    throw ApiError.notFound(`Certificate '${normalized}' not found`);
  }

  if (cert.status !== "valid") {
    throw ApiError.badRequest(`Certificate '${normalized}' has been revoked`);
  }

  // CRITICAL SECURITY RULE: Return only safe intended public metadata
  return {
    isVerified: true,
    certificateNumber: cert.certificateNumber,
    studentName: cert.studentName,
    courseTitle: cert.courseTitle,
    instructorName: cert.instructorName,
    issuedAt: cert.issuedAt,
    status: cert.status,
  };
}

async function getEligibleCoursesForCertificates(studentId) {
  const [enrollments, progresses, certs] = await Promise.all([
    Enrollment.find({
      student: studentId,
      status: { $in: ["active", "completed"] },
    })
      .populate({
        path: "course",
        select: "title slug instructor",
        populate: { path: "instructor", select: "name" },
      })
      .lean(),
    Progress.find({ student: studentId }).lean(),
    Certificate.find({ student: studentId }).lean(),
  ]);

  const progressMap = new Map(progresses.map((p) => [String(p.course), p]));
  const certMap = new Map(certs.map((c) => [String(c.course), c]));

  const validEnrollments = enrollments.filter((e) => Boolean(e.course));
  const results = [];

  for (const enr of validEnrollments) {
    const courseId = String(enr.course._id);
    const p = progressMap.get(courseId);
    const cert = certMap.get(courseId) || null;
    const progressPercent = Math.min(100, Math.max(0, Number(p?.percent) || 0));
    const isCourseCompleted =
      enr.status === "completed" ||
      Boolean(p && (p.isCompleted || progressPercent >= 100)) ||
      Boolean(cert);

    const certQuiz = await ClassroomQuiz.findOne({
      course: courseId,
      status: "published",
      ...(isCourseCompleted ? {} : { isCertificateExam: true }),
    })
      .sort({ isCertificateExam: -1, createdAt: -1 })
      .lean();

    // Show on Certificates page if course is 100% completed OR has a published Certification Exam
    if (!isCourseCompleted && !certQuiz) {
      continue;
    }

    let examQuiz = null;
    if (certQuiz) {
      const attempts = await QuizAttempt.find({
        course: courseId,
        quiz: certQuiz._id,
        student: studentId,
        status: { $in: ["submitted", "auto_submitted"] },
      })
        .select("percentage")
        .lean();

      const bestScorePercent = attempts.reduce(
        (max, a) => Math.max(max, Number(a.percentage) || 0),
        0
      );
      examQuiz = {
        id: String(certQuiz._id),
        title: certQuiz.title,
        durationMinutes: certQuiz.durationMinutes || 30,
        questionCount: Array.isArray(certQuiz.questions) ? certQuiz.questions.length : 0,
        totalMarks: certQuiz.totalMarks || 0,
        passingPercent: 70,
        attemptsUsed: attempts.length,
        maxAttempts: certQuiz.maxAttempts || 1,
        bestScorePercent,
        passed: bestScorePercent >= 70,
      };
    }

    results.push({
      courseId,
      courseTitle: enr.course.title,
      instructorName: enr.course.instructor?.name || "CoreCraft Faculty",
      isCourseCompleted,
      progressPercent: isCourseCompleted ? 100 : progressPercent,
      completedAt: enr.completedAt || enr.updatedAt,
      certificate: cert
        ? {
            id: String(cert._id),
            certificateNumber: cert.certificateNumber,
            studentName: cert.studentName,
            courseTitle: cert.courseTitle,
            instructorName: cert.instructorName,
            issuedAt: cert.issuedAt,
          }
        : null,
      examQuiz,
    });
  }

  return results;
}

module.exports = {
  generateCertificate,
  getMyCertificates,
  getEligibleCoursesForCertificates,
  getCertificateById,
  getCertificatePdf,
  verifyCertificatePublic,
};

