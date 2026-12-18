const mongoose = require("mongoose");
const ApiError = require("../../utils/apiError");

function validateCreateNote(data) {
  const { courseId, lessonId, content, timestampSeconds, isBookmark } = data || {};
  if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
    throw ApiError.badRequest("Valid courseId is required");
  }
  if (!lessonId || !mongoose.Types.ObjectId.isValid(lessonId)) {
    throw ApiError.badRequest("Valid lessonId is required");
  }
  if (!content || typeof content !== "string" || !content.trim()) {
    throw ApiError.badRequest("Note content is required");
  }
  if (content.trim().length > 3000) {
    throw ApiError.badRequest("Note content cannot exceed 3000 characters");
  }
  if (
    timestampSeconds !== undefined &&
    (typeof timestampSeconds !== "number" ||
      Number.isNaN(timestampSeconds) ||
      timestampSeconds < 0)
  ) {
    throw ApiError.badRequest("timestampSeconds must be a non-negative number");
  }
  if (isBookmark !== undefined && typeof isBookmark !== "boolean") {
    throw ApiError.badRequest("isBookmark must be a boolean");
  }
}

module.exports = { validateCreateNote };
