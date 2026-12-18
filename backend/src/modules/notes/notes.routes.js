const express = require("express");
const notesController = require("./notes.controller");
const { authenticate } = require("../../middleware/authenticate.middleware");
const { authorize } = require("../../middleware/authorize.middleware");
const { USER_ROLES } = require("../../config/constants.config");

const router = express.Router();

router.use(authenticate, authorize(USER_ROLES.STUDENT, USER_ROLES.ADMIN));

router.get("/course/:courseId", notesController.getCourseNotes);
router.post("/", notesController.createNote);
router.delete("/:noteId", notesController.deleteNote);

module.exports = router;
