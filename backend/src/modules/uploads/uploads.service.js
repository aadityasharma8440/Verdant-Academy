const fs = require("fs");
const mongoose = require("mongoose");
const cloudinaryService = require("../../services/cloudinary.service");
const { validateVideoReference } = require("./uploads.validation");
const Upload = require("../../models/Upload.model");
const Lesson = require("../../models/Lesson.model");
const Course = require("../../models/Course.model");
const lessonsService = require("../lessons/lessons.service");
const ApiError = require("../../utils/apiError");
const { formatPaginationMeta } = require("../../utils/pagination");
const { USER_ROLES, VIDEO_PROVIDER } = require("../../config/constants.config");

class UploadsService {
  /**
   * Upload an image to Cloudinary and track ownership in Upload model
   */
  async uploadImage(file, user, options = {}) {
    if (!file || !file.buffer) {
      throw ApiError.badRequest("No image file uploaded");
    }

    const folder = options.folder || "verdant_academy/courses";
    const result = await cloudinaryService.uploadImage(file.buffer, {
      folder,
      filename: `img_${Date.now()}`,
    });

    if (user && user._id) {
      await Upload.create({
        publicId: result.publicId,
        resourceType: "image",
        uploadedBy: user._id,
        url: result.url,
        secureUrl: result.secureUrl || result.url,
        bytes: result.bytes || 0,
        format: result.format || "",
        folder,
      });
    }

    return result;
  }

  /**
   * Upload a resource (PDF / document) to Cloudinary and track ownership
   */
  async uploadResource(file, user, options = {}) {
    if (!file || !file.buffer) {
      throw ApiError.badRequest("No resource file uploaded");
    }

    const folder = options.folder || "verdant_academy/resources";
    const result = await cloudinaryService.uploadResource(file.buffer, {
      folder,
      filename: `doc_${Date.now()}`,
    });

    if (user && user._id) {
      await Upload.create({
        publicId: result.publicId,
        resourceType: "raw",
        uploadedBy: user._id,
        url: result.url,
        secureUrl: result.secureUrl || result.url,
        bytes: result.bytes || 0,
        format: result.format || "pdf",
        folder,
      });
    }

    return result;
  }

  /**
   * Upload a recorded video to Cloudinary and track ownership
   */
  async uploadVideo(file, user, options = {}) {
    if (!file || (!file.path && !file.buffer)) {
      throw ApiError.badRequest("No video file uploaded");
    }

    const folder = options.folder || "verdant_academy/videos";
    try {
      const result = await cloudinaryService.uploadVideo(file.path || file.buffer, {
        folder,
        filename: `vid_${Date.now()}`,
        bytes: file.size,
      });

      if (user && user._id) {
        const courseRef =
          options.courseId && mongoose.Types.ObjectId.isValid(options.courseId)
            ? options.courseId
            : null;
        const lessonRef =
          options.lessonId && mongoose.Types.ObjectId.isValid(options.lessonId)
            ? options.lessonId
            : null;
        const parsedDuration = Math.max(
          0,
          Number(result.duration ?? options.duration ?? 0) || 0
        );

        await Upload.create({
          publicId: result.publicId,
          resourceType: "video",
          uploadedBy: user._id,
          url: result.url,
          secureUrl: result.secureUrl || result.url,
          bytes: result.bytes || file.size || 0,
          format: result.format || "mp4",
          folder,
          originalFilename:
            typeof file.originalname === "string" ? file.originalname.trim() : "",
          duration: parsedDuration,
          course: courseRef,
          lesson: lessonRef,
        });
      }

      return result;
    } finally {
      if (file.path) {
        await fs.promises.unlink(file.path).catch(() => {});
      }
    }
  }

  /**
   * Validate and register a secure external video reference
   */
  registerVideoReference(data) {
    const validated = validateVideoReference(data);
    return {
      ...validated,
      verified: true,
      registeredAt: new Date().toISOString(),
    };
  }

  /**
   * Delete media asset by public ID with strict ownership verification
   */
  async deleteMedia(publicId, resourceType = "image", user) {
    if (!publicId || typeof publicId !== "string" || !publicId.trim()) {
      throw ApiError.badRequest("publicId is required");
    }

    const trimmedPublicId = publicId.trim();

    if (!user) {
      throw ApiError.unauthorized("Authentication required");
    }

    const asset = await Upload.findOne({ publicId: trimmedPublicId });

    if (asset) {
      // Check ownership or admin privilege
      const isOwner = asset.uploadedBy.toString() === user._id.toString();
      const isAdmin = user.role === USER_ROLES.ADMIN;

      if (!isOwner && !isAdmin) {
        throw ApiError.forbidden("You do not have permission to delete this asset");
      }

      const success = await cloudinaryService.deleteAsset(
        trimmedPublicId,
        resourceType || asset.resourceType
      );
      await Upload.findByIdAndDelete(asset._id);
      return { success, publicId: trimmedPublicId };
    }

    // Asset record not found in database: only Admin can delete orphan assets
    if (user.role === USER_ROLES.ADMIN) {
      const success = await cloudinaryService.deleteAsset(trimmedPublicId, resourceType);
      return { success, publicId: trimmedPublicId };
    }

    throw ApiError.forbidden(
      "Asset not found or you do not have permission to delete this asset"
    );
  }

  /**
   * List uploaded assets with strict instructor ownership scoping and linked lesson metadata
   */
  async listUploads(user, { resourceType, page = 1, limit = 20 } = {}) {
    if (!user || !user._id) {
      throw ApiError.unauthorized("Authentication required");
    }

    const filter = {};
    if (user.role !== USER_ROLES.ADMIN) {
      filter.uploadedBy = user._id;
    }

    if (resourceType) {
      const normalizedType = String(resourceType).trim().toLowerCase();
      if (!["image", "raw", "video"].includes(normalizedType)) {
        throw ApiError.badRequest(`Invalid resourceType "${resourceType}"`);
      }
      filter.resourceType = normalizedType;
    }

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [totalItems, rawUploads] = await Promise.all([
      Upload.countDocuments(filter),
      Upload.find(filter)
        .select(
          "_id publicId resourceType format bytes duration originalFilename createdAt secureUrl url course lesson"
        )
        .populate("course", "_id title slug")
        .populate("lesson", "_id title legacyId course")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
    ]);

    // Also resolve legacy Lesson links via videoPublicId where upload.lesson is null
    const publicIds = rawUploads.map((u) => u.publicId).filter(Boolean);
    const linkedLessons =
      publicIds.length > 0
        ? await Lesson.find({ videoPublicId: { $in: publicIds } })
            .select("_id title legacyId videoPublicId course")
            .populate("course", "_id title slug")
            .lean()
        : [];

    const lessonByPublicId = new Map();
    for (const l of linkedLessons) {
      if (l.videoPublicId && !lessonByPublicId.has(l.videoPublicId)) {
        lessonByPublicId.set(l.videoPublicId, l);
      }
    }

    const items = rawUploads.map((u) => {
      const resolvedLesson = u.lesson || lessonByPublicId.get(u.publicId) || null;
      const resolvedCourse =
        u.course || (resolvedLesson && resolvedLesson.course) || null;

      return {
        _id: u._id,
        publicId: u.publicId,
        resourceType: u.resourceType,
        format: u.format || "",
        bytes: Number(u.bytes || 0),
        duration: Number(u.duration || 0),
        originalFilename: u.originalFilename || "",
        createdAt: u.createdAt,
        secureUrl: u.secureUrl || u.url || "",
        course: resolvedCourse
          ? {
              _id: resolvedCourse._id || resolvedCourse,
              title: resolvedCourse.title || "",
              slug: resolvedCourse.slug || "",
            }
          : null,
        lesson: resolvedLesson
          ? {
              _id: resolvedLesson._id || resolvedLesson,
              title: resolvedLesson.title || "",
              legacyId: resolvedLesson.legacyId || null,
            }
          : null,
      };
    });

    return {
      items,
      pagination: formatPaginationMeta(totalItems, safePage, safeLimit),
    };
  }

  /**
   * Securely attach an existing uploaded video to a target lesson without re-uploading
   */
  async attachVideoToLesson({ uploadId, lessonId }, user) {
    if (!user || !user._id) {
      throw ApiError.unauthorized("Authentication required");
    }

    if (!uploadId || !mongoose.Types.ObjectId.isValid(uploadId)) {
      throw ApiError.badRequest("Valid uploadId is required");
    }
    if (!lessonId || !mongoose.Types.ObjectId.isValid(lessonId)) {
      throw ApiError.badRequest("Valid lessonId is required");
    }

    const [upload, lesson] = await Promise.all([
      Upload.findById(uploadId),
      Lesson.findById(lessonId),
    ]);

    if (!upload) {
      throw ApiError.notFound("Upload record not found");
    }
    if (upload.resourceType !== "video") {
      throw ApiError.badRequest("Only video uploads can be attached to a lesson");
    }
    if (!lesson) {
      throw ApiError.notFound("Target lesson not found");
    }

    const course = await Course.findById(lesson.course);
    if (!course) {
      throw ApiError.notFound("Target course not found");
    }

    const isAdmin = user.role === USER_ROLES.ADMIN;
    const ownsUpload = upload.uploadedBy.toString() === user._id.toString();
    const ownsCourse = course.instructor.toString() === user._id.toString();

    if (!isAdmin && (!ownsUpload || !ownsCourse)) {
      throw ApiError.forbidden(
        "You do not have permission to attach this upload to the selected lesson"
      );
    }

    // Prevent silent reassignment if already linked to another lesson
    if (upload.lesson && upload.lesson.toString() !== lesson._id.toString()) {
      throw ApiError.conflict(
        "This uploaded video is already attached to another lesson"
      );
    }

    const conflictingLesson = await Lesson.findOne({
      _id: { $ne: lesson._id },
      videoPublicId: upload.publicId,
    })
      .select("_id title")
      .lean();

    if (conflictingLesson) {
      throw ApiError.conflict(
        `This video is already attached to lesson "${conflictingLesson.title}"`
      );
    }

    if (
      upload.lesson &&
      upload.lesson.toString() === lesson._id.toString() &&
      lesson.videoPublicId === upload.publicId
    ) {
      throw ApiError.conflict("This video is already attached to this lesson");
    }

    lesson.videoProvider = VIDEO_PROVIDER.CLOUDINARY;
    lesson.videoUrl = upload.secureUrl || upload.url;
    lesson.videoPublicId = upload.publicId;
    if (upload.duration > 0 && (!lesson.videoDuration || lesson.videoDuration === 0)) {
      lesson.videoDuration = upload.duration;
    }
    await lesson.save();

    upload.course = course._id;
    upload.lesson = lesson._id;
    await upload.save();

    await lessonsService.syncCourseCurriculum(course._id);

    const isStagedDraft =
      lesson.isPublished === false || lesson.status === "draft";
    if (!isStagedDraft) {
      await lessonsService.handlePublishedCourseLessonChange(course, user);
    }

    return {
      lesson,
      upload: {
        _id: upload._id,
        publicId: upload.publicId,
        course: upload.course,
        lesson: upload.lesson,
      },
    };
  }
}

module.exports = new UploadsService();
