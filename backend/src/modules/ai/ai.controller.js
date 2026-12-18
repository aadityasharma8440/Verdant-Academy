const aiService = require("./ai.service");
const aiValidation = require("./ai.validation");
const ApiResponse = require("../../utils/apiResponse");
const asyncHandler = require("../../utils/asyncHandler");

const studyAssistant = asyncHandler(async (req, res) => {
  aiValidation.validateStudyAssistantPayload(req.body);
  const result = await aiService.askStudyAssistant({
    ...req.body,
    user: req.user,
  });
  return ApiResponse.success(res, 200, "AI study assistant response generated", result);
});

const generateQuiz = asyncHandler(async (req, res) => {
  aiValidation.validateGenerateQuizPayload(req.body);
  const result = await aiService.generateQuizQuestions(req.body);
  return ApiResponse.success(res, 200, "AI quiz questions generated", result);
});

module.exports = {
  studyAssistant,
  generateQuiz,
};
