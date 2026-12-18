const mongoose = require("mongoose");
const ApiError = require("../../utils/apiError");

function validateStudyAssistantPayload(data) {
  const { question, courseTitle, lessonTitle, courseId, lessonId, moduleTitle, history } =
    data || {};
  if (!question || typeof question !== "string" || !question.trim()) {
    throw ApiError.badRequest("question is required");
  }
  if (question.trim().length > 2000) {
    throw ApiError.badRequest("question cannot exceed 2000 characters");
  }
  if (courseTitle && typeof courseTitle !== "string") {
    throw ApiError.badRequest("courseTitle must be a string");
  }
  if (lessonTitle && typeof lessonTitle !== "string") {
    throw ApiError.badRequest("lessonTitle must be a string");
  }
  if (moduleTitle && typeof moduleTitle !== "string") {
    throw ApiError.badRequest("moduleTitle must be a string");
  }
  if (courseId && !mongoose.Types.ObjectId.isValid(courseId)) {
    throw ApiError.badRequest("Invalid courseId format");
  }
  if (lessonId && !mongoose.Types.ObjectId.isValid(lessonId)) {
    throw ApiError.badRequest("Invalid lessonId format");
  }
  if (history !== undefined && !Array.isArray(history)) {
    throw ApiError.badRequest("history must be an array");
  }
}

function validateGenerateQuizPayload(data) {
  const { topic, count, difficulty } = data || {};
  if (!topic || typeof topic !== "string" || !topic.trim()) {
    throw ApiError.badRequest("topic is required to generate quiz questions");
  }
  if (count !== undefined && (typeof count !== "number" || !Number.isFinite(count) || count < 1 || count > 100)) {
    throw ApiError.badRequest("count must be a number between 1 and 100");
  }
  if (
    difficulty &&
    ![
      "beginner",
      "intermediate",
      "advanced",
      "easy",
      "easy_to_medium",
      "medium",
      "medium_to_hard",
      "hard",
    ].includes(String(difficulty).toLowerCase())
  ) {
    throw ApiError.badRequest(
      "difficulty must be easy, easy_to_medium, medium, medium_to_hard, hard, beginner, intermediate, or advanced"
    );
  }
}

module.exports = {
  validateStudyAssistantPayload,
  validateGenerateQuizPayload,
};
