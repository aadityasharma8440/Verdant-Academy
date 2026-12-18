const express = require("express");
const aiController = require("./ai.controller");
const { authenticate } = require("../../middleware/authenticate.middleware");
const { authorize } = require("../../middleware/authorize.middleware");
const { USER_ROLES } = require("../../config/constants.config");

const router = express.Router();

router.use(authenticate);

router.post("/study-assistant", aiController.studyAssistant);
router.post(
  "/generate-quiz",
  authorize(USER_ROLES.INSTRUCTOR, USER_ROLES.ADMIN),
  aiController.generateQuiz
);

module.exports = router;
