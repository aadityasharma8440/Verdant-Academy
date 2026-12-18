const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
      index: true,
    },
    lessonTitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },
    content: {
      type: String,
      required: [true, "Note content is required"],
      trim: true,
      maxlength: [3000, "Note content cannot exceed 3000 characters"],
    },
    timestampSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    isBookmark: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

noteSchema.index({ student: 1, course: 1, createdAt: -1 });

const Note = mongoose.model("Note", noteSchema);

module.exports = Note;
