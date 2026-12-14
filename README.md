<div align="center">

# 🎓 EduSphere — AI-Powered Learning & Career Studio

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12%2B-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Django%20REST-5.1-092E20?style=for-the-badge&logo=django&logoColor=white" alt="Django">
  <img src="https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/PostgreSQL%20%2F%20SQLite-Database-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="Database">
  <img src="https://img.shields.io/badge/JWT-SimpleJWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT">
  <img src="https://img.shields.io/badge/ReportLab-PDF%20Certificates-E0234E?style=for-the-badge&logo=adobeacrobatreader&logoColor=white" alt="ReportLab">
  <img src="https://img.shields.io/badge/E2E%20Tests-27%2F27%20Passing-10B981?style=for-the-badge&logo=checkmarx&logoColor=white" alt="E2E Tests">
</p>

**EduSphere** is an enterprise-grade, high-performance, full-stack AI-Powered Learning & Career Studio. Engineered with **Django 5.1 / Django REST Framework** and **React 19 / Vite**, it delivers a seamless end-to-end learning lifecycle featuring multi-role RBAC, interactive video learning, gamified streak tracking, accredited PDF certificates with public QR verification, commercial discount engines, and an AI-driven career advisor.

[Live Demo](#-default-credentials) • [Key Features](#-key-features) • [Tech Stack](#-technology-stack) • [Architecture](#-project-architecture) • [API Directory](#-rest-api-directory) • [Setup Guide](#-installation--setup) • [E2E Testing](#-automated-testing--qa)

---

</div>

## 📋 Table of Contents

- [🌟 Platform Overview](#-platform-overview)
- [✨ Key Features](#-key-features)
  - [🎓 Student Experience](#-student-experience)
  - [💬 Interactive Learning & Video Studio](#-interactive-learning--video-studio)
  - [🏆 Public Certificate Verification & Social Proof](#-public-certificate-verification--social-proof)
  - [🔥 Gamification & Retention Engine](#-gamification--retention-engine)
  - [💰 Commercial Monetization & Coupons](#-commercial-monetization--coupons)
  - [👨‍🏫 Instructor Studio & Portfolio](#-instructor-studio--portfolio)
  - [🎛️ Admin Command Center](#-admin-command-center)
  - [🤖 AI Career Advisor](#-ai-career-advisor)
  - [🎨 Modern UI/UX & Dual Themes](#-modern-uiux--dual-themes)
- [🛠️ Technology Stack](#️-technology-stack)
- [📁 Project Architecture](#-project-architecture)
- [🔌 REST API Directory](#-rest-api-directory)
- [🚀 Installation & Setup](#-installation--setup)
- [🔑 Default Credentials](#-default-credentials)
- [🧪 Automated Testing & QA](#-automated-testing--qa)
- [🗄️ Database Models & Relationships](#️-database-models--relationships)
- [🔒 Security & Authentication](#-security--authentication)
- [🤝 Contributing](#-contributing)
- [📝 License](#-license)

---

## 🌟 Platform Overview

EduSphere bridges the gap between structured academia and modern self-paced online education. The platform supports three primary stakeholders:

```
┌────────────────────────────────────────────────────────────────────────┐
│                     EduSphere Learning & Career Studio                   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       ▼                            ▼                            ▼
┌──────────────┐             ┌──────────────┐             ┌──────────────┐
│   STUDENT    │             │   TEACHER    │             │    ADMIN     │
├──────────────┤             ├──────────────┤             ├──────────────┤
│ • Browse &   │             │ • Syllabus   │             │ • Platform   │
│   Enroll     │             │   Builder    │             │   Metrics    │
│ • Video Notes│             │ • Video &    │             │ • User Moder-│
│   & Q&A      │             │   Quiz Studio│             │   ation      │
│ • Quizzes    │             │ • Revenue &  │             │ • Payout     │
│ • Streaks &  │             │   Withdrawals│             │   Approvals  │
│   Badges     │             │ • Public     │             │ • Audit Logs │
│ • Verified   │             │   Instructor │             │ • Course     │
│   Certs      │             │   Profile    │             │   Review     │
└──────────────┘             └──────────────┘             └──────────────┘
```

---

## ✨ Key Features

### 🎓 Student Experience
- **Course Discovery & Filtering:** Advanced multi-filter search by category, difficulty level, rating, and price.
- **Wishlist & Bookmarking:** Save prospective courses with one-click toggles and local storage sync.
- **Seamless Enrollment & Checkout:** Integrated checkout with coupon support, dynamic invoice generation, and simulated payment gateways.
- **My Learning Dashboard:** Track enrolled courses, completion percentages, next lectures, and academic milestones.

### 💬 Interactive Learning & Video Studio
- **90% Anti-Skip Completion Gate:** Requires students to actively watch at least 90% of a lecture before it can be marked completed, ensuring genuine learning retention.
- **Timestamped Video Notes:** Take private notes pinned to exact video playback timestamps (`02:45`); click any note to seek immediately to that exact second in the lecture.
- **Lecture Q&A Discussions:** Threaded question-and-answer forum tied to individual lectures. Students can post questions, upvote helpful threads, and view verified instructor replies with dedicated instructor badges.

### 🏆 Public Certificate Verification & Social Proof
- **ReportLab Dynamic PDF Generation:** High-resolution, tamper-evident certificates with official seal, student name, instructor credentials, completion date, and unique alphanumeric verification code.
- **Public Verification Registry (`/verify-certificate/:code`):** Accessible to anyone without login. Employers, universities, and peers can enter a certificate code to verify authenticity in real-time.
- **Social Sharing:** One-click integration to add completed credentials to LinkedIn Profiles or download the official PDF directly from the public registry.

### 🔥 Gamification & Retention Engine
- **Daily Learning Streaks:** Real-time flame counter (`StreakBadge`) that tracks consecutive days of learning activity with automatic rollover and milestone alerts.
- **52-Week Activity Heatmap:** GitHub-style interactive SVG contribution graph in the student profile displaying year-long study density and tooltip activity logs.
- **Milestone Badges & Trophy Cabinet:** Unlocks achievement badges as students hit key milestones:
  - 🚀 *Quick Starter* (First completed lecture)
  - 📚 *Dedicated Learner* (5+ lectures completed)
  - 🎯 *Quiz Master* (100% quiz score achievement)
  - 🎓 *Scholar* (First accredited course certificate)
  - 🔥 *Streak Champion* (Consecutive study streak)

### 💰 Commercial Monetization & Coupons
- **Promotional Coupon System:** Instructors and admins can create promotional discount codes (`PERCENTAGE` or `FIXED_AMOUNT`) with expiration dates, maximum redemption limits, and course-specific targeting.
- **Live Checkout Recalculation:** Real-time discount validation displaying original strikethrough pricing, total savings, and adjusted checkout totals.
- **Multi-Gateway Simulation:** Supports bKash, Nagad, Rocket, Upay, Visa, Mastercard, and simulated Stripe checkout.
- **Instructor Revenue & Payouts:** Automated instructor revenue shares, pending balance tracking, and withdrawal requests.

### 👨‍🏫 Instructor Studio & Portfolio
- **Course & Lecture Builder:** Multi-step syllabus builder supporting rich descriptions, video uploads, YouTube integration, and lecture reordering.
- **Quiz Management Studio:** Custom question authoring, multiple-choice options, answer keys, and passing thresholds.
- **Public Instructor Profiles:** Showcases instructor bio, credentials, course offerings, student ratings, education, and idempotent professional experience history.
- **Earnings & Analytics:** Real-time metrics on gross revenue, net payout balances, student enrollment velocity, and withdrawal status.

### 🎛️ Admin Command Center
- **Executive Analytics:** High-level platform KPIs covering total platform revenue, total enrollments, active courses, and user distributions.
- **User Moderation:** One-click role management, account suspension/banning, and teacher status toggles.
- **Financial Oversight:** Manage and approve teacher withdrawal requests with automated balance deductions and transaction logs.
- **Audit Trails:** Comprehensive logging of administrative actions for compliance and transparency.

### 🤖 AI Career Advisor
- **Context-Aware Recommendations:** AI assistant that analyzes student bios, enrollment histories, and tech career goals.
- **21+ CSE Industry Roadmaps:** Comprehensive learning paths for Frontend, Backend, Full-Stack, Machine Learning, DevOps, Cloud Architecture, Cybersecurity, and more.

### 🎨 Modern UI/UX & Dual Themes
- **Glassmorphism Design System:** Translucent card surfaces, backdrop blurs, fluid micro-interactions, and accessible contrast ratios.
- **Dark Mode & Light Mode:** Seamless theme toggling with theme persistence in `localStorage` and synchronized backend preferences.
- **Mobile Responsive:** Fluid layout built from mobile-first breakpoints up to ultra-wide displays.

---

## 🛠️ Technology Stack

### Backend
| Component | Technology | Version | Description |
| :--- | :--- | :--- | :--- |
| **Language** | Python | 3.12+ | Core backend runtime |
| **Framework** | Django | 5.1+ | Enterprise web framework |
| **REST APIs** | Django REST Framework (DRF) | 3.15+ | High-throughput REST API engine |
| **Authentication** | SimpleJWT | 5.3+ | Stateless JSON Web Token authentication |
| **Database** | PostgreSQL / SQLite | 14+ / 3.x | Relational database persistence |
| **PDF Engine** | ReportLab | 4.0+ | Dynamic programmatic PDF certificates & invoices |
| **CORS** | django-cors-headers | 4.3+ | Secure cross-origin resource sharing |
| **Realtime** | Django Channels & Daphne | 4.0+ | ASGI & WebSocket support |

### Frontend
| Component | Technology | Version | Description |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React | 19.2.0 | Next-generation declarative UI architecture |
| **Build Tool** | Vite | 7.2.4 | High-speed build tooling and instant HMR |
| **Routing** | React Router DOM | 7.11.0 | Nested, role-guarded client-side routes |
| **Icons** | Lucide React | 0.562.0 | Modern, clean vector iconography |
| **Animations** | Framer Motion | 12.29.2 | Smooth layout transitions and feedback animations |
| **Charts** | Recharts | 3.7.0 | SVG-based responsive analytics and heatmaps |
| **HTTP Client** | Axios | 1.13.2 | Interceptor-enabled REST client with JWT refresh |
| **Tokens** | jwt-decode | 4.0.0 | Client-side JWT payload parsing |

---

## 📁 Project Architecture

```
EduMaster-LearningManagementSystem/
├── edusphere-backend/                   # Django REST Framework Backend
│   ├── manage.py                       # CLI management script
│   ├── requirements.txt                # Python package manifest
│   ├── tests_e2e.py                    # 24-Suite Automated E2E Test Suite
│   ├── lms_backend/                    # Project Core Configuration
│   │   ├── settings.py                 # Django settings, DB, JWT, CORS, Media
│   │   ├── urls.py                     # Root API router (110+ endpoints)
│   │   ├── wsgi.py                     # WSGI entrypoint
│   │   └── asgi.py                     # ASGI entrypoint
│   └── apps/                           # Domain-Driven Django Apps
│       ├── users/                      # Auth, Profiles, Gamification, Streaks, Badges
│       ├── courses/                    # Courses, Lectures, Q&A Discussions, Notes, Wishlist
│       ├── quizzes/                    # Quizzes, Questions, Auto-grading, Assignments
│       ├── certificates/               # ReportLab PDF Generator & Public Verification API
│       ├── payments/                   # Checkout, Coupons, Invoices & Teacher Withdrawals
│       ├── reviews/                    # Course Ratings & Testimonials
│       ├── notifications/              # System Notifications & Alerts
│       └── ai/                         # AI Career Advisor & Learning Paths
│
└── edusphere-frontend/                  # React 19 + Vite Frontend SPA
    ├── package.json                    # NPM scripts and dependencies
    ├── vite.config.js                  # Vite configuration & server proxy
    ├── index.html                      # Single page HTML entry
    └── src/
        ├── App.jsx                     # Root router & route definitions
        ├── main.jsx                    # React 19 bootstrap entry
        ├── auth/                       # Role-based route guards (ProtectedRoute.jsx)
        ├── api/                        # Axios API client modules
        ├── components/                 # Reusable UI components
        │   ├── common/                 # Navbar, Footer, Buttons, Modals
        │   ├── gamification/           # StreakBadge, ActivityHeatmap, BadgesShowcase
        │   ├── interactive/            # LectureQA, LectureNotes
        │   └── Layout.jsx              # Main layout wrapper
        └── pages/                      # 40+ Role-Specific View Pages
            ├── Home.jsx                # Public landing page
            ├── BrowseCourses.jsx       # Course catalog & search
            ├── CourseDetails.jsx       # Course syllabus & overview
            ├── LecturePlayer.jsx       # Anti-skip video player, Q&A & Notes
            ├── PaymentPage.jsx         # Checkout with live coupon validation
            ├── CertificateVerificationPage.jsx # Public certificate lookup
            ├── Profile.jsx             # Student profile, streaks, heatmap & badges
            ├── TeacherDashboard.jsx    # Instructor course and revenue studio
            └── admin/                  # Admin dashboard, reports & moderation
```

---

## 🔌 REST API Directory

The backend exposes over **110 RESTful API endpoints**. Below is a reference of the primary services:

### 🔐 Authentication & Accounts (`/api/auth/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new student or teacher account | No |
| `POST` | `/api/auth/login` | Authenticate credentials & return JWT tokens | No |
| `GET` | `/api/auth/check-email` | Verify email uniqueness during signup | No |
| `POST` | `/api/auth/forgot-password` | Dispatch 6-digit OTP code to registered email | No |
| `POST` | `/api/auth/reset-password` | Validate OTP and apply new password | No |

### 📚 Course Catalog & Public (`/api/courses/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses/categories` | Retrieve all active course categories | No |
| `GET` | `/api/courses/filter` | Search, filter, and paginate published courses | No |
| `GET` | `/api/courses/{courseId}` | Detailed syllabus, lectures, and instructor data | No |
| `GET` | `/api/courses/{courseId}/lectures` | Retrieve lecture curriculum for enrolled course | Student / Teacher |

### 💬 Interactive Learning, Q&A & Notes (`/api/courses/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses/{cId}/lectures/{lId}/discussions` | List threaded Q&A discussions for lecture | Enrolled / Teacher |
| `POST` | `/api/courses/{cId}/lectures/{lId}/discussions` | Post a new lecture discussion question | Enrolled / Teacher |
| `POST` | `/api/courses/discussions/{dId}/replies` | Reply to an existing discussion thread | Enrolled / Teacher |
| `GET` | `/api/courses/{cId}/lectures/{lId}/notes` | Fetch student's timestamped notes for lecture | Enrolled Student |
| `POST` | `/api/courses/{cId}/lectures/{lId}/notes` | Save a new note pinned to video timestamp | Enrolled Student |
| `DELETE`| `/api/courses/notes/{noteId}` | Delete a personal lecture note | Note Author |

### 🏆 Certificates & Public Verification (`/api/certificates/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/certificates/available` | List student's eligible completed courses | Student |
| `GET` | `/api/certificates/download/{courseId}` | Generate & stream official ReportLab PDF | Enrolled Student |
| `GET` | `/api/certificates/verify/{code_or_id}` | Public certificate verification endpoint | **Public (No Auth)** |
| `GET` | `/api/certificates/public-download/{code}` | Direct public certificate PDF download | **Public (No Auth)** |

### 🔥 Gamification & Streaks (`/api/student/gamification/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/student/gamification/summary` | Fetch streaks, 52-week heatmap & unlocked badges | Student |

### 💰 Payments, Checkout & Coupons (`/api/payments/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/payments/coupons/validate` | Validate coupon code & recalculate pricing | Student |
| `GET` | `/api/payments/coupons` | List all coupons (Teacher / Admin) | Teacher / Admin |
| `POST` | `/api/payments/coupons` | Create new promotional coupon | Teacher / Admin |
| `POST` | `/api/payments/checkout` | Process simulated enrollment payment | Student |
| `GET` | `/api/student/invoices/{courseId}/download`| Download PDF tax invoice | Enrolled Student |

### 👨‍🏫 Instructor Studio (`/api/teacher/` & `/api/revenue/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/teacher/dashboard` | Aggregated instructor dashboard metrics | Teacher |
| `GET` | `/api/teacher/courses/my` | List instructor's authored courses | Teacher |
| `POST` | `/api/teacher/courses` | Create new course draft | Teacher |
| `PUT` | `/api/teacher/courses/{id}` | Update course metadata, price, or description | Teacher |
| `POST` | `/api/teacher/courses/{cId}/lectures` | Upload and attach video lecture | Teacher |
| `PUT` | `/api/teacher/courses/{cId}/lectures/reorder` | Reorder lecture curriculum sequence | Teacher |
| `GET` | `/api/revenue/teacher/summary` | Live earnings breakdown and balance | Teacher |
| `POST` | `/api/revenue/withdraw` | Submit payout withdrawal request | Teacher |
| `GET` | `/api/revenue/my-withdrawals` | History of past withdrawal requests | Teacher |

### 🎛️ Admin Management (`/api/admin/`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Platform-wide analytics and KPIs | Admin |
| `GET` | `/api/admin/students` | Paginated student registry | Admin |
| `GET` | `/api/admin/teachers` | Paginated instructor registry | Admin |
| `PUT` | `/api/admin/teachers/{id}/toggle` | Toggle teacher approval status | Admin |
| `GET` | `/api/admin/all-pending` | Pending instructor withdrawal requests | Admin |
| `POST` | `/api/admin/complete/{id}` | Approve and finalize withdrawal payout | Admin |
| `GET` | `/api/admin/reports/revenue` | High-level financial reporting | Admin |

---

## 🚀 Installation & Setup

### Prerequisites
- **Python 3.10+** (Python 3.12 recommended)
- **Node.js 18+** & **npm 9+**
- **Git**
- Optional: PostgreSQL (defaults to zero-config SQLite for local development)

---

### Step 1: Clone Repository
```bash
git clone https://github.com/obaidulsaiki/EduSphere-LearningManagementSystem.git
cd EduSphere-LearningManagementSystem
```

---

### Step 2: Backend Setup (Django REST Framework)

1. **Navigate to backend directory:**
   ```bash
   cd edusphere-backend
   ```

2. **Create and activate a virtual environment:**
   - **Windows (PowerShell):**
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Apply database migrations:**
   ```bash
   python manage.py migrate
   ```

5. **Start Django development server:**
   ```bash
   python manage.py runserver 8080
   ```
   > Backend API will be active at: **`http://localhost:8080/`**  
   > Django Admin Panel: **`http://localhost:8080/admin/`**

---

### Step 3: Frontend Setup (React 19 + Vite)

1. **Open a new terminal and navigate to frontend directory:**
   ```bash
   cd edusphere-frontend
   ```

2. **Install NPM dependencies:**
   ```bash
   npm install
   ```

3. **Verify or create environment configuration:**
   Create a `.env` file in `edusphere-frontend/`:
   ```env
   VITE_API_URL=http://localhost:8080
   ```

4. **Start Vite development server:**
   ```bash
   npm run dev
   ```
   > React Application will launch at: **`http://localhost:5173/`**

---

## 🔑 Default Credentials

The platform ships with pre-configured demo accounts for all three user roles:

| Role | Email | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **👑 Admin** | `admin@lms.com` | `admin123` | Full platform administration, reports, user bans, payout approvals |
| **👨‍🏫 Teacher** | `jane@teacher.com` | `password123` | Course authoring, video studio, quiz creator, revenue withdrawals |
| **🎓 Student** | `john@student.com` | `password123` | Course enrollment, video player, notes, Q&A, certificates, streaks |

*Alternatively, you can register a new account on `/register` choosing either Student or Teacher.*

---

## 🧪 Automated Testing & QA

EduSphere includes an end-to-end integration and security test suite (`tests_e2e.py`) that validates the complete platform lifecycle across **27 comprehensive test suites**:

```bash
# Activate your backend virtual environment first
cd edusphere-backend
python tests_e2e.py
```

### Verified Test Suites (27/27 Passing):
```
[PASS]  1. Root HTML Landing & Categories API
[PASS]  2. Auth Check Email API
[PASS]  3. Admin Login & JWT Generation
[PASS]  4. Admin Dashboard Metrics
[PASS]  5. Admin Teachers & Students Pagination
[PASS]  6. Teacher Registration & Login
[PASS]  7. Teacher Profile & Experience Management (Idempotent)
[PASS]  8. Teacher Course & Lecture Creation
[PASS]  9. Teacher Quiz Creation & Question Configuration
[PASS] 10. Public Course Search, Filter & Detail Views
[PASS] 11. Student Registration & Login
[PASS] 12. Student Wishlist Toggle & Verification
[PASS] 13. Student Course Enrollment & Payment Confirmation
[PASS] 14. Student Lecture Completion & Progress Tracking (90% Anti-skip)
[PASS] 15. Student Quiz Submission & 100% Score Calculation
[PASS] 16. Course Completion PDF Certificate Generation (ReportLab)
[PASS] 17. Course Reviews & Rating Calculations
[PASS] 18. User Settings & Preferences (Dark / Light Mode)
[PASS] 19. AI Assistant Recommendation & Deep Navigation
[PASS] 20. Teacher Financials & Withdrawal Request
[PASS] 21. Public Certificate Verification & Registry API (/verify-certificate/:code)
[PASS] 22. Lecture Interactive Q&A Discussions & Timestamped Notes
[PASS] 23. Student Gamification Engine (Streaks, Heatmap & Badges)
[PASS] 24. Promotional Coupon System & Checkout Discount Calculation
[PASS] 25. AI Lecture Co-Pilot, Explainer & Study Flashcards
[PASS] 26. AI Course Architect Syllabus & Quiz Generation
[PASS] 27. AI Skill-Gap Analysis & Local Ollama Status
==================================================
VERIFICATION SUMMARY: 27/27 TESTS PASSED
==================================================
```

---

## 🗄️ Database Models & Relationships

The database is structured around high-efficiency normalized Django models:

```mermaid
erDiagram
    BASE_USER ||--o| STUDENT_PROFILE : has
    BASE_USER ||--o| TEACHER_PROFILE : has
    BASE_USER ||--o| USER_STREAK : maintains
    BASE_USER ||--o{ USER_ACTIVITY_LOG : logs
    BASE_USER ||--o{ USER_BADGE : earns

    TEACHER_PROFILE ||--o{ COURSE : authors
    COURSE ||--o{ LECTURE : contains
    COURSE ||--o{ ENROLLMENT : has
    COURSE ||--o| QUIZ : assesses
    COURSE ||--o{ COUPON : offers

    LECTURE ||--o{ LECTURE_DISCUSSION : hosts
    LECTURE_DISCUSSION ||--o{ DISCUSSION_REPLY : replies
    LECTURE ||--o{ LECTURE_NOTE : pins

    STUDENT_PROFILE ||--o{ ENROLLMENT : makes
    ENROLLMENT ||--o| CERTIFICATE : awards
    ENROLLMENT ||--o{ COMPLETED_LECTURE : tracks
    STUDENT_PROFILE ||--o{ QUIZ_RESULT : submits
    STUDENT_PROFILE ||--o{ PAYMENT : executes
```

### Core Model Groups:
- **`apps.users`**: `User` (Custom AbstractUser with `STUDENT`, `TEACHER`, `ADMIN` roles), `StudentProfile`, `TeacherProfile`, `TeacherExperience`, `TeacherEducation`, `UserStreak`, `UserActivityLog`, `UserBadge`.
- **`apps.courses`**: `Course`, `Category`, `Lecture`, `CompletedLecture`, `Wishlist`, `LectureDiscussion`, `DiscussionReply`, `LectureNote`.
- **`apps.quizzes`**: `Quiz`, `Question`, `QuizResult`, `AssignmentSubmission`.
- **`apps.certificates`**: `Certificate` (storing student, course, issue date, dynamic PDF binary, and unique verification code).
- **`apps.payments`**: `Payment`, `Coupon`, `TeacherWithdrawalRequest`, `Invoice`.
- **`apps.reviews`**: `Review` (ratings from 1 to 5 stars with written feedback).

---

## 🔒 Security & Authentication

- **Stateless JWT Tokens**: Tokens are cryptographically signed using HS256 with granular claims (`user_id`, `email`, `role`).
- **Role-Based Access Control (RBAC)**: Enforced both at the API view level (`@permission_classes([IsAuthenticated])`, custom role permissions) and at client route level (`ProtectedRoute.jsx`).
- **Cryptographic Password Hashing**: Utilizes PBKDF2 with SHA256 hashing conforming to NIST standards.
- **Verification Gate (OTP)**: Two-factor verification for security-critical actions such as password resets and primary email modifications.
- **SQL & XSS Prevention**: Django ORM parameterized queries prevent SQL injection; React JSX escaping prevents cross-site scripting.

---

## 🤝 Contributing

We welcome contributions from developers worldwide! To contribute:

1. **Fork** this repository.
2. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/StunningNewFeature
   ```
3. **Commit** your changes with clear messages:
   ```bash
   git commit -m "feat: Add stunning new feature"
   ```
4. **Run tests** to ensure no regressions:
   ```bash
   python edusphere-backend/tests_e2e.py
   ```
5. **Push** to your fork:
   ```bash
   git push origin feature/StunningNewFeature
   ```
6. **Open a Pull Request** against `main`.

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for complete details.

---

## 👨‍💻 Author & Maintainer

**Obaidul Saiki**
- **GitHub:** [@obaidulsaiki](https://github.com/obaidulsaiki)
- **Repository:** [EduSphere-LearningManagementSystem](https://github.com/obaidulsaiki/EduSphere-LearningManagementSystem)

---

<div align="center">
  <sub>Built with ❤️ for learners, educators, and creators worldwide. ⭐ Star this repo if you find it valuable!</sub>
</div>
