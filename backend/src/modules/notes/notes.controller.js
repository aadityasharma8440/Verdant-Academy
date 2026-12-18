const notesService = require("./notes.service");
const notesValidation = require("./notes.validation");
const ApiResponse = require("../../utils/apiResponse");
const asyncHandler = require("../../utils/asyncHandler");

const getCourseNotes = asyncHandler(async (req, res) => {
  const notes = await notesService.getCourseNotes(req.user._id, req.params.courseId);
  return ApiResponse.success(res, 200, "Course notes retrieved successfully", { notes });
});

const createNote = asyncHandler(async (req, res) => {
  notesValidation.validateCreateNote(req.body);
  const note = await notesService.createNote(req.user._id, req.body);
  return ApiResponse.success(res, 201, "Note saved successfully", { note });
});

const deleteNote = asyncHandler(async (req, res) => {
  const result = await notesService.deleteNote(req.user._id, req.params.noteId);
  return ApiResponse.success(res, 200, "Note deleted successfully", result);
});

module.exports = {
  getCourseNotes,
  createNote,
  deleteNote,
};
