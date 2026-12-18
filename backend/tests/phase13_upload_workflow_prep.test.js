const { describe, it, before, after, mock } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../src/app");
const { connectDatabase, disconnectDatabase } = require("../src/database/database");
const cloudinaryService = require("../src/services/cloudinary.service");
const User = require("../src/models/User.model");
const Category = require("../src/models/Category.model");
const Course = require("../src/models/Course.model");
const Lesson = require("../src/models/Lesson.model");
const Upload = require("../src/models/Upload.model");
const {
  USER_ROLES,
  COURSE_STATUS,
  LESSON_TYPE,
  VIDEO_PROVIDER,
} = require("../src/config/constants.config");

describe("Phase 13 - Remaining Recorded Videos Upload Workflow Preparation", () => {
  let instCookie = null;
  let instUser = null;
  let catId = null;
  let courseId = null;
  let lessonIds = [];
  const createdPublicIds = [];

  before(async () => {
    await connectDatabase();

    const instEmail = "phase13.inst@verdantacademy.com";
    await User.deleteMany({ email: instEmail });

    instUser = await User.create({
      name: "Phase13 Instructor",
      email: instEmail,
      password: "Password!2026",
      role: USER_ROLES.INSTRUCTOR,
      status: "active",
      isEmailVerified: true,
    });

    const loginRes = await request(app).post("/api/v1/auth/login").send({
      email: instEmail,
      password: "Password!2026",
      expectedRole: USER_ROLES.INSTRUCTOR,
    });
    instCookie = loginRes.headers["set-cookie"][0];

    const cat = await Category.create({
      name: `Phase13 Cat ${Date.now()}`,
      slug: `phase13-cat-${Date.now()}`,
    });
    catId = cat._id;

    const course = await Course.create({
      title: "Phase 13 Prep Course",
      slug: `phase13-prep-${Date.now()}`,
      description: "Test course for Phase 13 upload workflow preparation",
      instructor: instUser._id,
      category: catId,
      status: COURSE_STATUS.PUBLISHED,
      price: 40,
      originalPrice: 20,
    });
    courseId = course._id;

    const defs = [
      { legacyId: "les-1-1", title: "Course Overview & Objectives", order: 0, isFreePreview: true, duration: "13m", durationMinutes: 13 },
      { legacyId: "les-1795424324758", title: "HTML", order: 1, isFreePreview: false, duration: "12:00", durationMinutes: 10 },
      { legacyId: "les-1795424330845", title: "CSS", order: 2, isFreePreview: false, duration: "12:00", durationMinutes: 10 },
      { legacyId: "les-1795424340068", title: "JavaScript", order: 3, isFreePreview: false, duration: "12:00", durationMinutes: 10 },
    ];

    for (const def of defs) {
      const lesson = await Lesson.create({
        course: courseId,
        createdBy: instUser._id,
        sectionTitle: "Module 1: Getting Started",
        sectionOrder: 0,
        type: LESSON_TYPE.VIDEO,
        videoProvider: VIDEO_PROVIDER.NONE,
        videoUrl: "",
        videoPublicId: "",
        ...def,
      });
      lessonIds.push(lesson._id);
    }
  });

  after(async () => {
    mock.restoreAll();
    if (courseId) {
      await Lesson.deleteMany({ course: courseId });
      await Course.deleteMany({ _id: courseId });
    }
    if (catId) await Category.deleteMany({ _id: catId });
    if (createdPublicIds.length > 0) {
      await Upload.deleteMany({ publicId: { $in: createdPublicIds } });
    }
    if (instUser) await User.deleteMany({ _id: instUser._id });
    await disconnectDatabase();
  });

  it("1. POST /api/v1/uploads/video captures Cloudinary duration, courseId, and lessonId", async () => {
    const mockPubId = `videos/phase13_html_${Date.now()}`;
    createdPublicIds.push(mockPubId);

    const uploadStub = mock.method(cloudinaryService, "uploadVideo", async () => ({
      url: `http://res.cloudinary.com/demo/video/upload/${mockPubId}.mp4`,
      secureUrl: `https://res.cloudinary.com/demo/video/upload/${mockPubId}.mp4`,
      publicId: mockPubId,
      format: "mp4",
      bytes: 1234567,
      duration: 845,
      resourceType: "video",
    }));

    const res = await request(app)
      .post("/api/v1/uploads/video")
      .set("Cookie", instCookie)
      .field("courseId", courseId.toString())
      .field("lessonId", lessonIds[1].toString())
      .attach("file", Buffer.from("fake-mp4-content"), {
        filename: "html-intro.mp4",
        contentType: "video/mp4",
      });

    uploadStub.mock.restore();

    assert.equal(res.status, 201);
    assert.equal(res.body.data.duration, 845);
    assert.equal(res.body.data.publicId, mockPubId);

    const uploadDoc = await Upload.findOne({ publicId: mockPubId }).lean();
    assert.ok(uploadDoc);
    assert.equal(uploadDoc.duration, 845);
    assert.equal(uploadDoc.originalFilename, "html-intro.mp4");
    assert.equal(uploadDoc.course.toString(), courseId.toString());
    assert.equal(uploadDoc.lesson.toString(), lessonIds[1].toString());
  });

  it("2. PUT /api/v1/classroom/:courseId/recorded-classes/:lessonId links Upload, updates duration, and preserves legacyIds & order", async () => {
    const mockPubId = `videos/phase13_css_${Date.now()}`;
    createdPublicIds.push(mockPubId);

    // Simulate an Upload created without courseId/lessonId
    const uploadDoc = await Upload.create({
      publicId: mockPubId,
      resourceType: "video",
      uploadedBy: instUser._id,
      url: `https://res.cloudinary.com/demo/video/upload/${mockPubId}.mp4`,
      secureUrl: `https://res.cloudinary.com/demo/video/upload/${mockPubId}.mp4`,
      bytes: 2345678,
      format: "mp4",
      originalFilename: "css-basics.mp4",
      duration: 912,
      course: null,
      lesson: null,
    });

    const cssLessonId = lessonIds[2];
    const res = await request(app)
      .put(`/api/v1/classroom/${courseId.toString()}/recorded-classes/${cssLessonId.toString()}`)
      .set("Cookie", instCookie)
      .send({
        title: "CSS",
        topic: "Module 1: Getting Started",
        videoUrl: uploadDoc.secureUrl,
        videoPublicId: mockPubId,
        durationMinutes: 15,
        duration: "15m",
        status: "published",
      });

    assert.equal(res.status, 200);

    const updatedLesson = await Lesson.findById(cssLessonId).lean();
    assert.equal(updatedLesson.legacyId, "les-1795424330845");
    assert.equal(updatedLesson.order, 2);
    assert.equal(updatedLesson.isFreePreview, false);
    assert.equal(updatedLesson.videoProvider, VIDEO_PROVIDER.CLOUDINARY);
    assert.equal(updatedLesson.videoPublicId, mockPubId);
    assert.equal(updatedLesson.duration, "15m");
    assert.equal(updatedLesson.durationMinutes, 15);

    const linkedUpload = await Upload.findById(uploadDoc._id).lean();
    assert.equal(linkedUpload.course.toString(), courseId.toString());
    assert.equal(linkedUpload.lesson.toString(), cssLessonId.toString());

    const lessonsCount = await Lesson.countDocuments({ course: courseId });
    assert.equal(lessonsCount, 4);

    const updatedCourse = await Course.findById(courseId).lean();
    assert.deepEqual(
      updatedCourse.curriculum[0].lessons.map((l) => l.id),
      ["les-1-1", "les-1795424324758", "les-1795424330845", "les-1795424340068"]
    );
  });
});
