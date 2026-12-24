# Software Requirements Specification (SRS) — CoreCraft
**Platform:** CoreCraft Online Course Platform & LMS  
**Version:** 2.0 (QA Testing Edition)  
**Prepared for:** QA Testing Team  

---

## 1. System Overview & Tech Stack

**CoreCraft** is a full-stack **Online Learning Management System (LMS) & Course Marketplace** supporting **Public Guests**, **Students**, **Instructors**, and **Admins**.

| Layer | Technology | Default Local URL |
|---|---|---|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Radix UI, React Hook Form + Zod, Recharts, Sonner | `http://localhost:3000` |
| **Backend** | Node.js, Express 5, MongoDB (Mongoose 9), Cookie-based Sessions (`HttpOnly`, `SameSite=Lax`) | `http://localhost:5000/api/v1` |
| **Media Storage** | Cloudinary (images, PDFs/resources, recorded videos up to 1 GB) | External |
| **Email Service** | Resend API / Gmail SMTP (Nodemailer) | External |
| **AI Features** | Google Gemini API (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`) | External |
| **Real-time Updates** | Server-Sent Events (SSE) at `/api/v1/realtime/stream` | Persistent HTTP |
| **Payments** | Simulated Checkout (default), HMAC-SHA256 webhook verification (Razorpay/Stripe enums defined) | Internal |

**Health Check:** `GET /api/v1/health` → `{ status: "healthy", database: "connected" | "disconnected", version: "1.0.0", service: "CoreCraft REST API", environment, uptime }`

---

## 2. User Roles, Authentication & Route Protection

### 2.1 Roles & Account Statuses
- **Roles:** `student`, `instructor`, `admin`
- **Account Statuses:** `active`, `suspended`, `deactivated`
- **Sessions:** Cryptographically secure opaque token hashed with SHA-256 and stored in MongoDB. Delivered via `HttpOnly` cookie (7-day default TTL) + companion metadata cookie. Also accepts `Authorization: Bearer <token>`.

### 2.2 Route Access & Redirect Rules (Expected QA Behavior)
| Route Prefix | Unauthenticated User | Wrong Role Authenticated | Special Gate |
|---|---|---|---|
| Public pages (`/`, `/courses`, etc.) | Allowed | Allowed | — |
| `/student/*` | Redirects to `/login?role=student&from=<path>` | Redirects to `/login?role=student&from=<path>` | If `emailVerified === false`, redirects to `/verify-email?email=<email>` |
| `/instructor/*` (except `/instructor/login`) | Returns **HTTP 404** (obscured) | Returns **HTTP 404** (obscured) | If `mustChangePassword === true`, redirects to `/instructor/change-password` |
| `/admin/*` (except `/admin/login`) | Returns **HTTP 404** (obscured) | Returns **HTTP 404** (obscured) | Authenticated `admin` on `/admin/login` redirects to `/admin/dashboard` |

> Protected Admin and Instructor backend APIs intentionally return **HTTP 404 Not Found** (`requireRoleOr404`) rather than `401/403` when accessed without the required role. QA should treat `404` on those routes as **expected behavior**.

---

## 3. Complete Frontend Route Map

### 3.1 Public Landing Pages
- `/` — Home (hero, featured courses, categories, active banners, announcements, testimonials)
- `/about` — About CoreCraft
- `/courses` — Course catalog (search, filter by category/level/price, sort, pagination)
- `/courses/[slug]` — Course detail (overview, curriculum outline, preview lessons, instructor bio, reviews, add to cart / free enroll)
- `/categories`, `/categories/[slug]` — Category directory and filtered course list
- `/instructors`, `/instructors/[slug]` — Public instructor directory and instructor profile
- `/verify`, `/verify/[certificateNumber]` — Public Certificate Verification
- `/contact` — Contact Us form (saves to MongoDB, emails admin support, creates in-app admin notification)
- `/faq`, `/privacy-policy`, `/refund-policy`, `/terms` — Informational & policy pages

### 3.2 Authentication & Onboarding
- `/login` — Student login (email/password + Google OAuth)
- `/register` — Student registration (forces `role: "student"`, country selector, Terms checkbox, sends email verification link + 6-digit OTP)
- `/verify-email` — Email verification via link token or 6-digit OTP + resend option
- `/forgot-password` — Request single-use expiring password reset link
- `/reset-password` — Set new password using reset token
- `/become-instructor` — Public Instructor Application form
- `/instructor/login` — Dedicated Instructor login
- `/admin/login` — Dedicated Admin login

### 3.3 Student Portal (`/student/*`)
- `/student/dashboard` — Overview (enrolled courses, progress, stats, recent activity)
- `/student/my-courses`, `/student/my-learning` — Enrolled courses & learning hub
- `/student/learning/[courseId]` — Lesson player (video/article/resource, mark complete, resume position, timestamped notes)
- `/student/classroom/[courseId]` — Full Course Classroom (recorded classes, announcements/notices, study materials, Q&A discussions, assignments & submissions, quizzes/exams, AI Study Assistant)
- `/student/cart` — Cart (add/remove courses, apply/remove coupon, currency-aware totals)
- `/student/checkout` — Order creation & simulated payment checkout
- `/student/orders` — Order history
- `/student/certificates` — Earned certificates, eligible courses, PDF download
- `/student/reviews` — Submitted course reviews
- `/student/wishlist` — Wishlisted courses
- `/student/notifications` — Real-time SSE notification center (mark read / mark all read / delete)
- `/student/support` — Support tickets (create, view thread, reply)
- `/student/profile` — Profile editing
- `/student/settings` — Change password, active sessions list (revoke single session / logout all devices)

### 3.4 Instructor Portal (`/instructor/*`)
- `/instructor/change-password` — Mandatory first-login password change for temporary passwords
- `/instructor/dashboard` — Instructor KPI overview
- `/instructor/courses` — Manage courses (`draft`, `pending_approval`, `published`, `rejected`, `expired`)
- `/instructor/courses/create` — Create new draft course
- `/instructor/courses/[courseId]/edit` — Edit course details, pricing, media, curriculum/lessons, submit for approval
- `/instructor/courses/[courseId]/classroom` — Recorded classes, posts/notices, materials, Q&A discussions, assignments & grading, quizzes & attempts, AI quiz generator, deadline reminders
- `/instructor/students` — Enrolled students & per-student performance
- `/instructor/analytics` — Course analytics & engagement charts
- `/instructor/earnings` — Revenue & transactions (base INR)
- `/instructor/payouts` — Payout balance, history, request payout
- `/instructor/reviews` — View & reply to student reviews
- `/instructor/notifications`, `/instructor/support`, `/instructor/profile`, `/instructor/settings`

### 3.5 Admin Portal (`/admin/*`)
- `/admin/dashboard` — Platform KPIs, revenue, user breakdown, enrollments
- `/admin/users` — Search/filter/paginate users, edit user, change status (`active`/`suspended`/`deactivated`), revoke sessions
- `/admin/students`, `/admin/students/[id]` — Student management & detail
- `/admin/instructors` — Provision instructors & manage accounts
- `/admin/instructor-applications` — Review, approve (set 8+ char password & create account), or reject applications
- `/admin/categories` — CRUD categories
- `/admin/courses` — Manage all courses, publish/unpublish, update start/expiry dates, delete
- `/admin/course-approvals` — Approve or reject submitted courses (rejection requires reason)
- `/admin/courses/[courseId]/classroom` — Admin view/management of any classroom
- `/admin/orders`, `/admin/payments`, `/admin/payouts`, `/admin/refunds` — Commerce, transactions, payouts & refunds
- `/admin/coupons` — CRUD coupons (percentage/fixed, limits, expiry)
- `/admin/reviews` — Moderate (publish/hide) & delete reviews
- `/admin/announcements`, `/admin/banners` — CRUD platform announcements & promotional banners
- `/admin/support` — All support tickets & contact messages
- `/admin/settings` — Public contact settings (`supportEmail`, `contactPhone`, `contactHours`, `address`, `responseTimeNote`)

---

## 4. Core Business Rules & Workflows

### 4.1 Authentication & Sessions
- Self-registration strictly creates `student` accounts and requires email verification (link token valid 24h **or** 6-digit OTP).
- Google OAuth sign-in is supported via `POST /api/v1/auth/google`.
- Password change requires current password, enforces new ≠ current, and invalidates other active sessions.
- Instructors created by Admin (or approved from applications) with `mustChangePassword: true` must change their password on first login.

### 4.2 Course Lifecycle
- Status flow: `draft` → `pending_approval` → `published` | `rejected` | `expired`.
- Levels: `beginner`, `intermediate`, `advanced`, `all_levels`.
- Lesson types: `video`, `article`, `quiz`, `resource`.
- Video providers: `cloudinary`, `youtube`, `vimeo`, `custom`, `none`.
- Public catalog lists only `published` courses. Rejection requires a mandatory reason.

### 4.3 File Uploads
| Asset Type | Max Size | Allowed Extensions | Validation |
|---|---|---|---|
| **Image** | 5 MB | `.jpg`, `.jpeg`, `.jfif`, `.png`, `.webp`, `.gif`, `.avif`, `.svg`, `.bmp`, `.ico`, `.tiff`, `.tif`, `.heic`, `.heif` | Multer + magic-byte check |
| **Resource** | 10 MB | `.pdf`, `.txt`, `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`, `.svg` | Multer + magic-byte check |
| **Video** | 1 GB | `.mp4`, `.webm`, `.mov` | Disk temp storage + MIME/ext check (15 min HTTP timeout) |

> Only `instructor` and `admin` roles may access `/api/v1/uploads/*` (others receive `404`).

### 4.4 Cart, Coupons, Orders & Payments
- **Base Currency:** `INR`. Frontend supports `INR` ↔ `USD` display toggle (default `85 INR = 1 USD` or `NEXT_PUBLIC_USD_TO_INR_RATE`), auto-detected from timezone (`Asia/Kolkata` / `Asia/Calcutta` → `INR`, else `USD`). Instructor/Admin accounting displays `INR`.
- **Sample Coupon Codes:** `CORECRAFT15`, `SAGE20`, `WELCOME10`, `BUILDER25`, `STUDY5` (demo coupon data).
- **Checkout:** Server-side price calculation prevents tampering. Order statuses: `processing`, `completed`, `cancelled`, `refunded`.
- **Payments:** Statuses `pending`, `paid`, `failed`, `refunded`. Duplicate payment completion calls are **idempotent** (no duplicate enrollments). Webhooks verify HMAC-SHA256 signatures via `timingSafeEqual`.
- **Free Enrollment:** ₹0 courses enroll directly via `POST /api/v1/enrollments/free/:courseId`.
- **Enrollment Expiry:** 1 year from enrollment by default, or `course.expiresAt` if configured.

### 4.5 Classroom, Progress & Notes
- Accessible only to enrolled students, owning instructor, or admin.
- Includes Recorded Classes, Announcements/Notices (with read tracking), Study Materials, Q&A Discussions with nested replies, Assignments (submission, evaluation/grading, deadline reminders), and Quizzes (start → save answer → submit / auto-submit, deadline reminders, attempt review).
- Video progress saves completion state and playback resume position.
- Students can add/delete timestamped notes per course.

### 4.6 Certificates
1. User must have a non-cancelled enrollment.
2. Course progress must be **100%** (`isCompleted` or `percent === 100`).
3. **Quiz Gate:** If the course has **any published quiz** (prioritizing `isCertificateExam`), the student must pass with **≥ 70%** score (`submitted` or `auto_submitted`).
4. Format: `CERT-YYYY-XXXXXX` (idempotent generation). Includes PDF download and public verification page.

### 4.7 AI & Real-time Features
- **AI Study Assistant:** `POST /api/v1/ai/study-assistant` (any authenticated user).
- **AI Quiz Generator:** `POST /api/v1/ai/generate-quiz` (`instructor` / `admin` only).
- **Real-time SSE:** `GET /api/v1/realtime/stream?courseId=...` pushes live notifications and classroom Q&A events.

---

## 5. REST API Endpoint Summary

**Base URL:** `http://localhost:5000/api/v1`  
**Standard Envelope:** `{ success: boolean, statusCode: number, message: string, data: any, meta?: pagination }`

| Module | Base Path | Endpoints |
|---|---|---|
| **Health** | `/health` | `GET /` |
| **Auth** | `/auth` | `POST /register`, `/login`, `/google`, `/logout`, `/logout-all`, `/forgot-password`, `/reset-password`, `/verify-email`, `/verify-otp`, `/resend-verification`, `/change-password`; `GET /me`, `/sessions`; `PATCH /profile`; `DELETE /sessions/:id` |
| **Admin** | `/admin` | `POST /login`, `/instructors`, `/users/:id/revoke-sessions`; `GET /users`, `/users/:id`, `/activity-logs`, `/instructor-applications`, `/instructor-applications/:id`; `PATCH /users/:id`, `/users/:id/status`, `/instructor-applications/:id/approve`, `/instructor-applications/:id/reject` |
| **Categories** | `/categories` | `GET /`, `/:slug`, `/admin/all`; `POST /`; `PUT /:id`; `DELETE /:id` |
| **Courses** | `/courses` | `GET /`, `/instructors/public`, `/:slugOrId`, `/instructor/my-courses`, `/instructor/:id`, `/admin/all`; `POST /`; `PUT /instructor/:id`; `PATCH /instructor/:id/submit`, `/admin/:id/approve`, `/admin/:id/dates`, `/admin/:id/reject`, `/admin/:id/publish`, `/admin/:id/unpublish`; `DELETE /instructor/:id`, `/admin/:id` |
| **Lessons** | `/lessons` | `GET /course/:courseId`, `/:lessonId`; `POST /course/:courseId`; `PUT /:lessonId`; `DELETE /:lessonId`; `PATCH /course/:courseId/reorder` |
| **Classroom** | `/classroom` | `GET /:courseId`; CRUD for `recorded-classes`, `posts` (+ `read`), `materials`, `discussions` (+ `replies`), `assignments` (+ `submit`, `submissions`, `evaluate`, `remind`), `quizzes` (+ `remind`, `attempts`, `attempts/start`, `attempts/:id/answer`, `attempts/:id/submit`) |
| **Uploads** | `/uploads` | `GET /`; `POST /image`, `/resource`, `/video`, `/video-ref`, `/attach-video`; `DELETE /` |
| **Coupons** | `/coupons` | `GET /validate`, `/`, `/:id`; `POST /`; `PUT /:id`; `DELETE /:id` |
| **Cart** | `/cart` | `GET /`; `POST /items`, `/coupon`; `DELETE /items/:courseId`, `/coupon`, `/` |
| **Orders** | `/orders` | `POST /checkout`, `/instructor/payouts`, `/:orderId/refund`; `GET /my-orders`, `/`, `/instructor/earnings`, `/instructor/payouts`, `/:orderId` |
| **Payments** | `/payments` | `POST /webhook`, `/verify`; `GET /`, `/:id` |
| **Enrollments** | `/enrollments` | `GET /instructor/students`, `/my-learning`, `/course/:courseId`, `/course/:courseId/students`; `POST /free/:courseId`; `PATCH /:enrollmentId/status` |
| **Progress** | `/progress` | `GET /course/:courseId`; `POST /lesson/:lessonId`; `PUT /lesson/:lessonId/position` |
| **Notes** | `/notes` | `GET /course/:courseId`; `POST /`; `DELETE /:noteId` |
| **Reviews** | `/reviews` | `GET /course/:courseId`, `/instructor/reviews`, `/`; `POST /course/:courseId`, `/instructor/reviews/:reviewId/reply`; `PUT /:reviewId`; `PATCH /:reviewId/moderate`; `DELETE /:reviewId` |
| **Certificates** | `/certificates` | `GET /verify/:certificateNumber`, `/my-certificates`, `/eligible-courses`, `/:id`, `/:id/pdf`; `POST /generate/:courseId` |
| **Dashboard** | `/dashboard` | `GET /admin`, `/instructor`, `/instructor/analytics`, `/student` |
| **Analytics** | `/analytics` | `GET /student`, `/instructor`, `/instructor/courses/:courseId/students`, `/instructor/courses/:courseId/students/:studentId`, `/admin` |
| **Notifications** | `/notifications` | `GET /`; `PATCH /read-all`, `/:id/read`; `DELETE /:id` |
| **Realtime** | `/realtime` | `GET /stream?courseId=...` (SSE) |
| **AI** | `/ai` | `POST /study-assistant`, `/generate-quiz` |
| **Announcements** | `/announcements` | `GET /`, `/admin/all`; `POST /`; `PUT /:id`; `PATCH /:id/status`; `DELETE /:id` |
| **Banners** | `/banners` | `GET /`, `/admin/all`; `POST /`; `PUT /:id`; `PATCH /:id/status`; `DELETE /:id` |
| **Support** | `/support` | `POST /tickets`, `/tickets/:id/messages`; `GET /tickets/my-tickets`, `/tickets/:id`, `/tickets`; `PATCH /tickets/:id/status` |
| **Instructor Apps** | `/instructor-applications` | `POST /`; `GET /admin`, `/admin/:id`; `PATCH /admin/:id/approve`, `/admin/:id/reject` |
| **Settings** | `/settings` | `GET /public`; `PATCH /` |
| **Contact** | `/contact` | `POST /`; `GET /` |

---

## 6. Standardized Validation Rules (Aligned Frontend + Backend)

| Form / Field | Frontend (Zod) | Backend |
|---|---|---|
| Full Name (Register) | min 2 chars | min 2, max 100 chars |
| Email | Valid email | Valid email |
| Password (Register / Reset / Change / First Login / Provision Instructor / Approve App) | **min 8 chars** | **min 8 chars** |
| Password (Login) | min 6 chars | required |
| OTP (Email Verify) | 6 digits | `/^\d{6}$/` |
| Country (Register) | min 2 chars | max 10 chars |
| Contact Message | **min 10 chars** | **min 10 chars** |
| Become Instructor — Short Bio | min 30 chars | Validated by backend schema |
| Become Instructor — Why Teach | min 25 chars | Validated by backend schema |
| Support Email (Admin Settings) | Valid email | Valid email |

---

## 7. Security & Non-Functional Requirements

- **Rate Limiting:** Auth endpoints **25 req / 15 min**; General API **600 req / 15 min** (returns HTTP `429` with `Retry-After`).
- **NoSQL Injection Sanitizer:** Recursively strips keys starting with `$` or containing `.`.
- **HTTP Headers:** `Helmet` (`crossOriginResourcePolicy: "cross-origin"`).
- **CORS:** Restricted to `FRONTEND_URL` origins with `credentials: true`.
- **Body Size Limit:** `10 MB` JSON / URL-encoded.
- **Video Upload Timeout:** `15 min` HTTP request timeout.
- **Error Handling:** Standardized JSON error responses; stack traces masked in production.

---

## 8. QA Notes & Security Checks

- **SVG Uploads:** `.svg` / `image/svg+xml` is currently permitted for image and resource uploads — QA should verify safe rendering / XSS handling if untrusted SVGs are uploaded.
- **Internal Keys:** Internal cookie/storage key names (e.g., `verdant_session`, `verdant_client_session`) are intentionally kept unchanged for `.env` and existing session compatibility; all visible product branding is **CoreCraft**.

---

## 9. High-Priority QA Test Checklist

- [ ] **Auth & Validation:** Register student with 7-char password (must fail both UI & API) → register with 8+ char password (must succeed) → verify OTP & email link → login/logout/logout-all → revoke single session → forgot/reset password → Google OAuth → rate-limit `429` → unverified student redirected to `/verify-email` → unauthorized `/admin` & `/instructor` return `404`.
- [ ] **Instructor Onboarding:** Submit `/become-instructor` → Admin approves with 8+ char password (7-char must fail) → Instructor logs in → forced redirect to `/instructor/change-password` if temp password flag is set.
- [ ] **Course Lifecycle:** Create draft → upload thumbnail/video/resource (valid, oversized, invalid MIME) → submit for review → Admin rejects (verify mandatory reason) → resubmit → Admin approves → confirm visible on `/courses`.
- [ ] **Commerce Flow:** Browse & filter → add to cart → apply valid/expired/invalid coupon → toggle `INR` ↔ `USD` → simulated checkout → verify enrollment activated & idempotency (retry does not duplicate) → free ₹0 direct enroll → Admin refund.
- [ ] **Classroom & Learning:** Video playback + resume position → mark lesson complete/incomplete → add/delete timestamped notes → recorded classes, posts (mark read), materials → Q&A discussions & nested replies → assignment submit + grading + reminder → quiz start, save answer, submit, pass/fail scores.
- [ ] **Certificates:** Below 100% progress (blocked) → 100% progress with quiz < 70% (blocked) → quiz ≥ 70% (issued) → PDF download → public `/verify/[certificateNumber]`.
- [ ] **AI & Real-time:** Student AI Study Assistant → Instructor/Admin AI Quiz Generator (blocked for student) → SSE live notifications across two tabs.
- [ ] **Support, Contact & Admin Controls:** Submit `/contact` with 9-char message (must fail both UI & API) → submit 10+ char message (must succeed, check DB, email, admin notification) → support ticket thread → Admin suspend/deactivate user (verify blocked) → Admin settings update reflected on `/contact`.
