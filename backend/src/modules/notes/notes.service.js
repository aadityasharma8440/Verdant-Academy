const mongoose = require("mongoose");
const Note = require("../../models/Note.model");
const Enrollment = require("../../models/Enrollment.model");
const ApiError = require("../../utils/apiError");

async function getCourseNotes(studentId, courseId) {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw ApiError.badRequest(`Invalid course ID format: '${courseId}'`);
  }
  const notes = await Note.find({ student: studentId, course: courseId })
    .sort({ createdAt: -1 })
    .lean();

  return notes.map((n) => ({
    id: n._id.toString(),
    courseId: n.course.toString(),
    lessonId: n.lesson.toString(),
    lessonTitle: n.lessonTitle || "",
    content: n.content,
    timestampSeconds: n.timestampSeconds || 0,
    isBookmark: Boolean(n.isBookmark),
    createdAt: n.createdAt,
  }));
}

async function createNote(studentId, payload) {
  const {
    courseId,
    lessonId,
    lessonTitle = "",
    content,
    timestampSeconds = 0,
    isBookmark = false,
  } = payload;

  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
    status: { $in: ["active", "completed"] },
  });
  if (!enrollment) {
    throw ApiError.forbidden("You must be enrolled in this course to save notes");
  }

  const note = await Note.create({
    student: studentId,
    course: courseId,
    lesson: lessonId,
    lessonTitle: String(lessonTitle).trim(),
    content: content.trim(),
    timestampSeconds: Math.max(0, Math.floor(timestampSeconds || 0)),
    isBookmark: Boolean(isBookmark),
  });

  return {
    id: note._id.toString(),
    courseId: note.course.toString(),
    lessonId: note.lesson.toString(),
    lessonTitle: note.lessonTitle,
    content: note.content,
    timestampSeconds: note.timestampSeconds,
    isBookmark: note.isBookmark,
    createdAt: note.createdAt,
  };
}

async function deleteNote(studentId, noteId) {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    throw ApiError.badRequest(`Invalid note ID format: '${noteId}'`);
  }
  const note = await Note.findById(noteId);
  if (!note) {
    throw ApiError.notFound("Note not found");
  }
  if (note.student.toString() !== studentId.toString()) {
    throw ApiError.forbidden("You can only delete your own notes");
  }
  await note.deleteOne();
  return { deletedId: noteId };
}

module.exports = {
  getCourseNotes,
  createNote,
  deleteNote,
};
