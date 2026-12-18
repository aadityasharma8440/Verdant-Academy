const mongoose = require("mongoose");
const env = require("../../config/env.config");
const logger = require("../../utils/logger");
const ApiError = require("../../utils/apiError");
const Course = require("../../models/Course.model");
const Lesson = require("../../models/Lesson.model");
const Enrollment = require("../../models/Enrollment.model");
const StudyMaterial = require("../../models/StudyMaterial.model");
const { USER_ROLES } = require("../../config/constants.config");

async function callGemini(
  promptOrContents,
  { responseMimeType = "text/plain", maxOutputTokens } = {}
) {
  if (!env.GEMINI_API_KEY) {
    return null;
  }

  const contents = Array.isArray(promptOrContents)
    ? promptOrContents
    : [{ role: "user", parts: [{ text: promptOrContents }] }];

  const candidateModels = Array.from(
    new Set([
      env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      "gemini-3.5-flash-lite",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
    ])
  );

  let lastError = null;
  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.4,
          responseMimeType,
          ...(maxOutputTokens ? { maxOutputTokens } : {}),
        },
      }),
    });

    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return text.trim();
    }

    const errText = await res.text().catch(() => "");
    logger.warn(`[AI] Gemini API error (${res.status}) on ${model}: ${errText.slice(0, 200)}`);
    lastError = new Error(`Gemini API request failed with status ${res.status}`);
    lastError.statusCode = res.status;
    if (res.status === 404 || res.status === 429 || res.status >= 500) {
      continue;
    }
    break;
  }

  throw lastError || new Error("Gemini API request failed");
}

async function askStudyAssistant({
  user = null,
  courseId = "",
  lessonId = "",
  courseTitle = "this course",
  moduleTitle = "",
  lessonTitle = "this lesson",
  lessonDescription = "",
  question,
  history = [],
}) {
  let resolvedCourseTitle = courseTitle;
  let resolvedCourseDesc = "";
  let resolvedModuleTitle = moduleTitle;
  let resolvedLessonTitle = lessonTitle;
  let resolvedLessonDesc = lessonDescription;
  let courseLessonsText = "";
  let materialListText = "";

  if (courseId && mongoose.Types.ObjectId.isValid(courseId)) {
    const course = await Course.findById(courseId)
      .select("title subtitle description instructor")
      .lean();
    if (!course) {
      throw ApiError.notFound("Course not found");
    }
    resolvedCourseTitle = course.title || resolvedCourseTitle;
    resolvedCourseDesc = course.description || course.subtitle || "";

    if (user && user.role === USER_ROLES.STUDENT) {
      const enrollment = await Enrollment.findOne({
        student: user._id,
        course: courseId,
        status: { $in: ["active", "completed"] },
      }).lean();

      if (!enrollment) {
        throw ApiError.forbidden(
          "You must be enrolled in this course to use the AI Tutor."
        );
      }
      if (enrollment.expiresAt && new Date(enrollment.expiresAt) < new Date()) {
        throw ApiError.forbidden(
          "Your access to this course has expired."
        );
      }
    }

    const allCourseLessons = await Lesson.find({ course: courseId })
      .select("title sectionTitle description")
      .sort({ order: 1 })
      .limit(30)
      .lean();

    if (allCourseLessons.length > 0) {
      courseLessonsText = allCourseLessons
        .map((l) => `- ${l.title}${l.sectionTitle ? ` (${l.sectionTitle})` : ""}`)
        .join("\n");
    }

    if (lessonId && mongoose.Types.ObjectId.isValid(lessonId)) {
      const lesson =
        allCourseLessons.find((l) => String(l._id) === String(lessonId)) ||
        (await Lesson.findOne({ _id: lessonId, course: courseId })
          .select("title sectionTitle description")
          .lean());
      if (lesson) {
        resolvedLessonTitle = lesson.title || resolvedLessonTitle;
        resolvedModuleTitle = lesson.sectionTitle || resolvedModuleTitle;
        if (lesson.description && !resolvedLessonDesc) {
          resolvedLessonDesc = lesson.description;
        }
      }
    }

    const materials = await StudyMaterial.find({
      course: courseId,
      status: "published",
    })
      .select("title topic fileType")
      .limit(8)
      .lean();

    if (materials.length > 0) {
      materialListText = materials
        .map((m) => `- ${m.title} (${m.topic || "General"}, ${m.fileType || "file"})`)
        .join("\n");
    }
  }

  const systemContext = [
    `You are Verdant Academy's helpful, beginner-friendly AI Tutor.`,
    `COURSE-WIDE SCOPE RULE: Answer ANY question related to the overall subject and curriculum of the course "${resolvedCourseTitle}" — DO NOT restrict answers only to the single currently open lesson "${resolvedLessonTitle}". For example, if the course is about Python and the student asks for an addition program, variables, loops, functions, or OOP, answer it directly and helpfully using the language/stack of "${resolvedCourseTitle}". Only politely decline questions completely unrelated to the subject of "${resolvedCourseTitle}" (e.g., sports, politics, movies).`,
    `LANGUAGE SUPPORT: Reply in English, Hindi, or Hinglish—matching the language or explicit preference of the student's question.`,
    `TEACHING STYLE: Give clear, simple explanations, include clean fenced code blocks (e.g. \`\`\`python) when programming examples are relevant, and provide topic summaries or practice questions when asked. Never invent fake lesson timestamps or non-existent files.`,
    `Course: ${resolvedCourseTitle}`,
    resolvedCourseDesc ? `Course Overview: ${resolvedCourseDesc}` : "",
    courseLessonsText ? `Course Curriculum Topics:\n${courseLessonsText}` : "",
    resolvedModuleTitle ? `Currently Open Module: ${resolvedModuleTitle}` : "",
    `Currently Open Lesson: ${resolvedLessonTitle}`,
    resolvedLessonDesc ? `Current Lesson Description:\n${resolvedLessonDesc}` : "",
    materialListText ? `Available Course Study Materials:\n${materialListText}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const sanitizedHistory = Array.isArray(history)
    ? history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .slice(-8)
        .map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.text.trim().slice(0, 1500) }],
        }))
    : [];

  const contents = [
    { role: "user", parts: [{ text: `Context for this tutoring session:\n${systemContext}` }] },
    { role: "model", parts: [{ text: `Understood. I am ready to help with "${resolvedLessonTitle}" in "${resolvedCourseTitle}" in English, Hindi, or Hinglish.` }] },
    ...sanitizedHistory,
    { role: "user", parts: [{ text: question.trim() }] },
  ];

  if (env.GEMINI_API_KEY) {
    try {
      const answer = await callGemini(contents);
      if (answer) {
        return { answer, provider: "gemini" };
      }
    } catch (err) {
      logger.warn(`[AI] Gemini error in study assistant: ${err.message}`);
      const isRateLimit = err?.statusCode === 429;
      return {
        answer: isRateLimit
          ? "AI Tutor is busy right now (rate limit reached). Please wait 15–30 seconds and try again."
          : "AI Tutor is temporarily unavailable right now. Please try again in a moment.",
        provider: "error",
      };
    }
  }

  return {
    answer:
      "AI Tutor is not configured yet. Please add a valid GEMINI_API_KEY in backend/.env.",
    provider: "fallback",
  };
}

async function generateQuizQuestions({
  courseTitle = "Course",
  topic,
  lessonDescription = "",
  count = 3,
  difficulty = "intermediate",
}) {
  const safeCount = Math.min(100, Math.max(1, Math.floor(Number(count) || 3)));
  const difficultyLabelMap = {
    easy: "Easy (foundational recall and basic understanding)",
    easy_to_medium: "Easy to Medium (gradual progression from basic concepts to practical application)",
    medium: "Medium (practical application and scenario-based)",
    medium_to_hard: "Medium to Hard (challenging application, edge cases, and deeper analysis)",
    hard: "Hard (advanced problem-solving, debugging, and architectural trade-offs)",
    beginner: "Beginner / Easy",
    intermediate: "Intermediate / Medium",
    advanced: "Advanced / Hard",
  };
  const difficultyInstruction =
    difficultyLabelMap[String(difficulty).toLowerCase()] || difficulty;

  const normalizeQuestions = (list) =>
    list.map((q) => ({
      questionText: String(q.questionText || "").trim(),
      type: "mcq",
      marks: Number(q.marks) > 0 ? Number(q.marks) : 1,
      negativeMarks: 0,
      explanation: String(q.explanation || "").trim(),
      options: Array.isArray(q.options)
        ? q.options.slice(0, 6).map((o) => ({
            text: String(o.text || "").trim(),
            isCorrect: Boolean(o.isCorrect),
          }))
        : [],
    }));

  if (env.GEMINI_API_KEY) {
    try {
      const collected = [];
      const seenTexts = new Set();
      const CHUNK_SIZE = 15;
      const maxRounds = Math.ceil(safeCount / CHUNK_SIZE) + 2;

      for (let round = 0; round < maxRounds && collected.length < safeCount; round += 1) {
        const remaining = safeCount - collected.length;
        const batchCount = Math.min(CHUNK_SIZE, remaining);
        const recentTitles = collected
          .slice(-15)
          .map((q, idx) => `${idx + 1}. ${q.questionText}`)
          .join("\n");

        const prompt = [
          `Generate exactly ${batchCount} unique multiple-choice quiz questions for an online course.`,
          `Course: ${courseTitle}`,
          `Topic: ${topic}`,
          `Difficulty Level: ${difficultyInstruction}`,
          lessonDescription ? `Context: ${lessonDescription}` : "",
          recentTitles
            ? `Do NOT repeat or rephrase any of these already generated questions:\n${recentTitles}`
            : "",
          `Return ONLY valid JSON matching this exact schema:`,
          `{"questions":[{"questionText":"...","explanation":"...","marks":1,"options":[{"text":"...","isCorrect":true},{"text":"...","isCorrect":false},{"text":"...","isCorrect":false},{"text":"...","isCorrect":false}]}]}`,
        ]
          .filter(Boolean)
          .join("\n");

        const raw = await callGemini(prompt, {
          responseMimeType: "application/json",
          maxOutputTokens: 8192,
        });
        if (!raw) break;

        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed?.questions) || parsed.questions.length === 0) {
          break;
        }

        for (const item of normalizeQuestions(parsed.questions)) {
          if (!item.questionText) continue;
          const key = item.questionText.toLowerCase();
          if (seenTexts.has(key)) continue;
          seenTexts.add(key);
          collected.push(item);
          if (collected.length >= safeCount) break;
        }
      }

      if (collected.length > 0) {
        return { questions: collected.slice(0, safeCount), provider: "gemini" };
      }
    } catch (err) {
      logger.warn(`[AI] Quiz generator falling back after Gemini error: ${err.message}`);
    }
  }

  // Structured fallback draft questions when GEMINI_API_KEY is not configured
  const templates = [
    {
      questionText: `Which statement best describes the primary goal of ${topic}?`,
      explanation: `Understanding the core purpose of ${topic} helps you apply it correctly in ${courseTitle}.`,
      options: [
        { text: `To solve core problems in ${topic} reliably and maintainably`, isCorrect: true },
        { text: `To bypass standard project architecture entirely`, isCorrect: false },
        { text: `To replace all testing and validation workflows`, isCorrect: false },
        { text: `To hardcode configuration values in production`, isCorrect: false },
      ],
    },
    {
      questionText: `When implementing ${topic} (${difficulty} level), what is a recommended best practice?`,
      explanation: `Consistent structure, validation, and clear separation of concerns are essential for ${topic}.`,
      options: [
        { text: `Keep logic modular, validated, and easy to test`, isCorrect: true },
        { text: `Duplicate business logic across every component`, isCorrect: false },
        { text: `Ignore edge cases and error handling`, isCorrect: false },
        { text: `Skip documentation and type checks`, isCorrect: false },
      ],
    },
    {
      questionText: `What should you verify first when troubleshooting an issue in ${topic}?`,
      explanation: `Checking inputs, state, and logs isolates root causes quickly in ${topic}.`,
      options: [
        { text: `Input data, state transitions, and error logs`, isCorrect: true },
        { text: `Deleting the database before inspecting logs`, isCorrect: false },
        { text: `Disabling all security middleware`, isCorrect: false },
        { text: `Changing unrelated UI colors`, isCorrect: false },
      ],
    },
  ];

  const questions = Array.from({ length: safeCount }, (_, i) => {
    const tpl = templates[i % templates.length];
    return {
      questionText: tpl.questionText,
      type: "mcq",
      marks: 1,
      negativeMarks: 0,
      explanation: tpl.explanation,
      options: tpl.options.map((o) => ({ ...o })),
    };
  });

  return { questions, provider: "fallback" };
}

module.exports = {
  askStudyAssistant,
  generateQuizQuestions,
};
