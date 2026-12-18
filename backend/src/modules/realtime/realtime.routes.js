const express = require("express");
const { authenticate } = require("../../middleware/authenticate.middleware");
const realtimeService = require("./realtime.service");

const router = express.Router();

router.get("/stream", authenticate, (req, res) => {
  const courseId =
    typeof req.query.courseId === "string" ? req.query.courseId.trim() : "";
  realtimeService.subscribeClient(req, res, {
    userId: req.user._id,
    courseId,
  });
});

module.exports = router;
