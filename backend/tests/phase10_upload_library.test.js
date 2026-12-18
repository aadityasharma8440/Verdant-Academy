const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");
const { connectDatabase, disconnectDatabase } = require("../src/database/database");
const User = require("../src/models/User.model");
const Category = require("../src/models/Category.model");
const Course = require("../src/models/Course.model");
const Lesson = require("../src/models/Lesson.model");
const Upload = require("../src/models/Upload.model");
const env = require("../src/config/env.config");
const seedAdmin = require("../scripts/seedAdmin");
const {
  USER_ROLES,
  COURSE_STATUS,
  VIDEO_PROVIDER,
} = require("../src/config/constants.config");

describe("Phase 10 - Uploaded Video Library & Secure Attachment Suite", () => {
  let adminCookie = null;
  let instACookie = null;
  let instBCookie = null;
  let studentCookie = null;
  let instA = null;
  let instB = null;
  let catId = null;
  let courseAId = null;
  let courseBId = null;
  let lessonA1Id = null;
  let lessonA2Id = null;
  let lessonB1Id = null;
  let orphanVideoId = null;
  let linkedVideoId = null;
  let imageUploadId = null;
  let instBVideoId = null;

  before(async () => {
    await seedAdmin();
    await connectDatabase();

    const adminRes = await request(app).post("/api/v1/auth/login").send({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      expectedRole: USER_ROLES.ADMIN,
    });
    adminCookie = adminRes.headers["set-cookie"][0];

    const instAEmail = "phase10.insta@verdantacademy.com";
    const instBEmail = "phase10.instb@verdantacademy.com";
    const stuEmail = "phase10.stu@verdantacademy.com";
    await User.deleteMany({ email: { $in: [instAEmail, instBEmail, stuEmail] } });

    instA = await User.create({
      name: "Phase10 Inst A",
      email: instAEmail,
      password: "Password!2026",
      role: USER_ROLES.INSTRUCTOR,
      status: "active",
      isEmailVerified: true,
    });
    instB = await User.create({
      name: "Phase10 Inst B",
      email: instBEmail,
      password: "Password!2026",
      role: USER_ROLES.INSTRUCTOR,
      status: "active",
      isEmailVerified: true,
    });
    await User.create({
      name: "Phase10 Student",
      email: stuEmail,
      password: "Password!2026",
      role: USER_ROLES.STUDENT,
      status: "active",
      isEmailVerified: true,
    });

    instACookie = (
      await request(app).post("/api/v1/auth/login").send({
        email: instAEmail,
        password: "Password!2026",
        expectedRole: USER_ROLES.INSTRUCTOR,
      })
    ).headers["set-cookie"][0];

    instBCookie = (
      await request(app).post("/api/v1/auth/login").send({
        email: instBEmail,
        password: "Password!2026",
        expectedRole: USER_ROLES.INSTRUCTOR,
      })
    ).headers["set-cookie"][0];

    studentCookie = (
      await request(app).post("/api/v1/auth/login").send({
        email: stuEmail,
        password: "Password!2026",
        expectedRole: USER_ROLES.STUDENT,
      })
    ).headers["set-cookie"][0];

    const cat = await Category.create({
      name: `Phase10 Cat ${Date.now()}`,
      description: "Test cat",
      status: "active",
    });
    catId = cat._id;

    const courseA = await Course.create({
      title: `Phase10 Course A ${Date.now()}`,
      description: "Course A description",
      category: catId,
      instructor: instA._id,
      price: 40,
      originalPrice: 20,
      status: COURSE_STATUS.PUBLISHED,
    });
    courseAId = courseA._id;

    const courseB = await Course.create({
      title: `Phase10 Course B ${Date.now()}`,
      description: "Course B description",
      category: catId,
      instructor: instB._id,
      price: 50,
      originalPrice: 50,
      status: COURSE_STATUS.PUBLISHED,
    });
    courseBId = courseB._id;

    const lessonA1 = await Lesson.create({
      course: courseAId,
      legacyId: "les-1-1",
      title: "Course Overview & Objectives",
      description: "Intro roadmap",
      duration: "08:30",
      durationMinutes: 9,
      sectionTitle: "Module 1: Getting Started",
      sectionOrder: 0,
      order: 0,
      isFreePreview: true,
      videoProvider: VIDEO_PROVIDER.NONE,
      videoUrl: "",
      isPublished: true,
      status: "published",
      createdBy: instA._id,
    });
    lessonA1Id = lessonA1._id;

    const lessonA2 = await Lesson.create({
      course: courseAId,
      legacyId: "les-1795424324758",
      title: "HTML",
      duration: "12:00",
      durationMinutes: 10,
      sectionTitle: "Module 1: Getting Started",
      sectionOrder: 0,
      order: 1,
      isFreePreview: false,
      videoProvider: VIDEO_PROVIDER.NONE,
      videoUrl: "",
      isPublished: true,
      status: "published",
      createdBy: instA._id,
    });
    lessonA2Id = lessonA2._id;

    const linkedPublicId = `videos/phase10_linked_${Date.now()}`;
    const lessonB1 = await Lesson.create({
      course: courseBId,
      title: "ss",
      duration: "13m",
      durationMinutes: 13,
      sectionTitle: "Recorded Classes",
      sectionOrder: 0,
      order: 0,
      videoProvider: VIDEO_PROVIDER.CLOUDINARY,
      videoUrl: `https://res.cloudinary.com/demo/video/upload/${linkedPublicId}.mp4`,
      videoPublicId: linkedPublicId,
      isPublished: true,
      status: "published",
      createdBy: instB._id,
    });
    lessonB1Id = lessonB1._id;

    const orphan = await Upload.create({
      publicId: `videos/phase10_orphan_${Date.now()}`,
      resourceType: "video",
      uploadedBy: instA._id,
      url: "https://res.cloudinary.com/demo/video/upload/orphan.mp4",
      secureUrl: "https://res.cloudinary.com/demo/video/upload/orphan.mp4",
      bytes: 20850906,
      format: "mp4",
      originalFilename: "overview.mp4",
      duration: 510,
    });
    orphanVideoId = orphan._id;

    const linkedUpload = await Upload.create({
      publicId: linkedPublicId,
      resourceType: "video",
      uploadedBy: instB._id,
      url: `https://res.cloudinary.com/demo/video/upload/${linkedPublicId}.mp4`,
      secureUrl: `https://res.cloudinary.com/demo/video/upload/${linkedPublicId}.mp4`,
      bytes: 20850906,
      format: "mp4",
    });
    linkedVideoId = linkedUpload._id;

    const instBOrphan = await Upload.create({
      publicId: `videos/phase10_instb_${Date.now()}`,
      resourceType: "video",
      uploadedBy: instB._id,
      url: "https://res.cloudinary.com/demo/video/upload/instb.mp4",
      secureUrl: "https://res.cloudinary.com/demo/video/upload/instb.mp4",
      bytes: 1024000,
      format: "mp4",
    });
    instBVideoId = instBOrphan._id;

    const img = await Upload.create({
      publicId: `images/phase10_img_${Date.now()}`,
      resourceType: "image",
      uploadedBy: instA._id,
      url: "https://res.cloudinary.com/demo/image/upload/thumb.jpg",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/thumb.jpg",
      bytes: 50000,
      format: "jpg",
    });
    imageUploadId = img._id;
  });

  after(async () => {
    await Upload.deleteMany({
      _id: { $in: [orphanVideoId, linkedVideoId, imageUploadId, instBVideoId] },
    });
    await Lesson.deleteMany({ course: { $in: [courseAId, courseBId] } });
    await Course.deleteMany({ _id: { $in: [courseAId, courseBId] } });
    if (catId) await Category.deleteOne({ _id: catId });
    await User.deleteMany({
      email: {
        $in: [
          "phase10.insta@verdantacademy.com",
          "phase10.instb@verdantacademy.com",
          "phase10.stu@verdantacademy.com",
        ],
      },
    });
    await disconnectDatabase();
  });

  it("1. Rejects unauthorized/student access to GET /api/v1/uploads with HTTP 404", async () => {
    const anonRes = await request(app).get("/api/v1/uploads?resourceType=video");
    assert.equal(anonRes.status, 404);

    const stuRes = await request(app)
      .get("/api/v1/uploads?resourceType=video")
      .set("Cookie", studentCookie);
    assert.equal(stuRes.status, 404);
  });

  it("2. Instructor sees only their own video uploads and excludes non-video uploads", async () => {
    const res = await request(app)
      .get("/api/v1/uploads?resourceType=video")
      .set("Cookie", instACookie);

    assert.equal(res.status, 200);
    const items = res.body.data.items;
    assert.equal(items.length, 1);
    assert.equal(items[0]._id, orphanVideoId.toString());
    assert.equal(items[0].originalFilename, "overview.mp4");
    assert.equal(items[0].duration, 510);
    assert.equal(items[0].lesson, null);
  });

  it("3. Admin sees uploads and detects legacy Lesson link via videoPublicId", async () => {
    const res = await request(app)
      .get("/api/v1/uploads?resourceType=video")
      .set("Cookie", adminCookie);

    assert.equal(res.status, 200);
    const items = res.body.data.items;
    const linkedItem = items.find((i) => i._id === linkedVideoId.toString());
    assert.ok(linkedItem);
    assert.ok(linkedItem.lesson);
    assert.equal(linkedItem.lesson._id, lessonB1Id.toString());
    assert.equal(linkedItem.lesson.title, "ss");
  });

  it("4. Rejects missing upload/lesson, non-video upload, and cross-instructor attachment", async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const missingUpload = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", instACookie)
      .send({ uploadId: fakeId, lessonId: lessonA1Id.toString() });
    assert.equal(missingUpload.status, 404);

    const missingLesson = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", instACookie)
      .send({ uploadId: orphanVideoId.toString(), lessonId: fakeId });
    assert.equal(missingLesson.status, 404);

    const nonVideo = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", instACookie)
      .send({ uploadId: imageUploadId.toString(), lessonId: lessonA1Id.toString() });
    assert.equal(nonVideo.status, 400);

    const crossInst = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", instBCookie)
      .send({ uploadId: orphanVideoId.toString(), lessonId: lessonA1Id.toString() });
    assert.equal(crossInst.status, 403);
  });

  it("5. Already-linked video cannot be reassigned silently (HTTP 409)", async () => {
    const res = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", adminCookie)
      .send({ uploadId: linkedVideoId.toString(), lessonId: lessonA1Id.toString() });

    assert.equal(res.status, 409);

    // Course B lesson remains untouched
    const lessonB = await Lesson.findById(lessonB1Id).lean();
    assert.equal(lessonB.title, "ss");
    assert.equal(lessonB.course.toString(), courseBId.toString());
  });

  it("6. Valid orphan video attachment preserves legacyId, metadata, and curriculum", async () => {
    const res = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", adminCookie)
      .send({ uploadId: orphanVideoId.toString(), lessonId: lessonA1Id.toString() });

    assert.equal(res.status, 200);

    const updatedLesson = await Lesson.findById(lessonA1Id).lean();
    assert.equal(updatedLesson.legacyId, "les-1-1");
    assert.equal(updatedLesson.title, "Course Overview & Objectives");
    assert.equal(updatedLesson.isFreePreview, true);
    assert.equal(updatedLesson.videoProvider, VIDEO_PROVIDER.CLOUDINARY);
    assert.ok(updatedLesson.videoPublicId.includes("phase10_orphan_"));

    const updatedUpload = await Upload.findById(orphanVideoId).lean();
    assert.equal(updatedUpload.course.toString(), courseAId.toString());
    assert.equal(updatedUpload.lesson.toString(), lessonA1Id.toString());

    const updatedCourse = await Course.findById(courseAId).lean();
    assert.equal(updatedCourse.status, COURSE_STATUS.PUBLISHED);
    assert.deepEqual(
      updatedCourse.curriculum[0].lessons.map((l) => l.id),
      ["les-1-1", "les-1795424324758"]
    );

    // Duplicate attachment to another lesson is now rejected with 409
    const dupRes = await request(app)
      .post("/api/v1/uploads/attach-video")
      .set("Cookie", adminCookie)
      .send({ uploadId: orphanVideoId.toString(), lessonId: lessonA2Id.toString() });
    assert.equal(dupRes.status, 409);
  });
});
