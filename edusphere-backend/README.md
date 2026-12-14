# 🎓 EduSphere — Django REST Framework Backend

EduSphere AI-Powered Learning & Career Studio backend powered by **Python 3.12+**, **Django 5.1 / Django REST Framework**, and **PostgreSQL / SQLite**, with **ReportLab** dynamic PDF compilation, **SimpleJWT** role-based authentication, and **Django Channels (WebSocket)** real-time notifications.

---

## 🏗 Tech Stack

| Component | Technology | Description |
|---|---|---|
| **Language** | Python 3.12+ | High-performance core backend runtime |
| **Framework** | Django 5.1+ | Enterprise web framework and ORM |
| **API** | Django REST Framework 3.15+ | 110+ secure, serialized RESTful API endpoints |
| **Authentication** | djangorestframework-simplejwt 5.3+ | Stateless JWT authentication (Student, Teacher, Admin) |
| **Database** | PostgreSQL / SQLite | Robust relational persistence with ACID transactions |
| **Real-time** | Django Channels 4.0+ & Daphne | WebSocket endpoints for live alerts and notifications |
| **Certificates** | ReportLab 4.0+ | Dynamic high-resolution accredited PDF certificates & invoices |
| **Gamification** | Custom Engine | Consecutive study streaks, 52-week activity heatmap & badges |
| **Monetization** | Coupon Engine | Flexible percentage/fixed discounts with live validation |
| **Testing** | Automated E2E Suite (`tests_e2e.py`) | 27 end-to-end integration and security test suites |

---

## 📁 Directory Structure

```text
edusphere-backend/
├── apps/
│   ├── users/            # Custom User, roles (Student, Teacher, Admin), streaks, badges, activity logs
│   ├── courses/          # Courses, lectures, interactive Q&A discussions, video notes, wishlist
│   ├── quizzes/          # Quizzes, questions, automated grading, assignments upload
│   ├── reviews/          # Course reviews & 5-star rating aggregations
│   ├── notifications/    # Notifications & WebSocket consumer (Channels)
│   ├── payments/         # Payments, checkout, promotional coupons, invoices, teacher withdrawals
│   ├── certificates/     # Completion certificates, ReportLab PDF generator, public verification registry
│   └── ai/               # AI career advisor & 21+ tech roadmaps
├── lms_backend/          # Project configuration (settings, urls, asgi, wsgi)
├── media/                # User uploaded media (avatars, thumbnails, certificates)
├── requirements.txt      # Python dependencies
├── manage.py             # Django CLI
├── tests_e2e.py          # 24-Suite Automated E2E Test Suite
└── README.md             # This backend documentation
```

---

## ⚡ Quick Setup & Running

### 1. Create and Activate Virtual Environment
```bash
cd edusphere-backend
python -m venv venv

# Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Linux / macOS
source venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run Migrations & Setup Admin
```bash
python manage.py migrate
```

> **Default Seed Accounts:**
> - Admin: `admin@lms.com` / `admin123`
> - Teacher: `jane@teacher.com` / `password123`
> - Student: `john@student.com` / `password123`

### 4. Start Backend Server
Run on port `8080` (matching the React frontend's default API URL):
```bash
python manage.py runserver 8080
```

Backend will be accessible at `http://localhost:8080/` with live status landing page and Django Admin at `http://localhost:8080/admin/`.

---

## 🧪 Automated Testing

Execute the comprehensive 27-test suite to verify all backend endpoints, business logic, security permissions, and edge cases:

```bash
python tests_e2e.py
```

All 27 test suites execute against the running or local test environment with 100% pass rate.

---

## 📡 API Endpoints Overview

### 🔐 Authentication (`/api/auth/`)
- `POST /api/auth/login` — Login (returns `{ id, name, email, role, token }`)
- `POST /api/auth/register` — Register student or teacher
- `GET /api/auth/check-email?email=...` — Check email availability
- `POST /api/auth/forgot-password` — Request 6-digit reset code
- `POST /api/auth/reset-password` — Reset password with code

### 📚 Courses & Catalog (`/api/courses/`)
- `GET /api/courses/` — List all published courses
- `GET /api/courses/filter` — Paginated and filtered course search
- `GET /api/courses/categories` — Distinct categories list
- `GET /api/courses/<id>` — Detailed course info with lectures & reviews

### 💬 Interactive Learning, Q&A & Notes (`/api/courses/`)
- `GET /api/courses/<courseId>/lectures/<lectureId>/discussions` — Threaded Q&A for lecture
- `POST /api/courses/<courseId>/lectures/<lectureId>/discussions` — Post discussion question
- `POST /api/courses/discussions/<discussionId>/replies` — Reply to discussion thread
- `GET /api/courses/<courseId>/lectures/<lectureId>/notes` — Fetch student's timestamped notes
- `POST /api/courses/<courseId>/lectures/<lectureId>/notes` — Save note pinned to timestamp
- `DELETE /api/courses/notes/<noteId>` — Delete personal note

### 🏆 Certificates & Public Verification (`/api/certificates/`)
- `GET /api/certificates/available` — Eligible completed courses
- `GET /api/certificates/download/<courseId>` — Download official PDF certificate
- `GET /api/certificates/verify/<code_or_id>` — **Public certificate verification registry**
- `GET /api/certificates/public-download/<code_or_id>` — **Public certificate PDF download**

### 🔥 Gamification & Streaks (`/api/student/gamification/`)
- `GET /api/student/gamification/summary` — Streaks, 52-week activity heatmap data, and earned badges

### 💰 Payments, Coupons & Invoices (`/api/payments/`)
- `POST /api/payments/coupons/validate` — Validate coupon and calculate real-time discount
- `GET /api/payments/coupons` — List all promotional coupons (Teacher/Admin)
- `POST /api/payments/coupons` — Create new coupon code
- `GET /api/student/invoices/<courseId>/download` — Download PDF tax invoice

### 👨‍🏫 Teacher Studio (`/api/teacher/` & `/api/revenue/`)
- `GET /api/teacher/dashboard` — Statistics (students, courses, revenue)
- `GET /api/teacher/courses/my` — List teacher's courses
- `POST /api/teacher/courses` — Create course
- `PUT/DELETE /api/teacher/courses/<id>` — Manage course
- `GET/POST /api/teacher/courses/<id>/lectures` — Upload lectures
- `PUT /api/teacher/courses/<id>/lectures/reorder` — Reorder curriculum sequence
- `GET /api/revenue/teacher/summary` — Earnings breakdown and pending balances
- `POST /api/revenue/withdraw` — Submit withdrawal request

### 🎛️ Admin Management (`/api/admin/`)
- `GET /api/admin/dashboard` — Platform overview metrics
- `GET /api/admin/teachers` — Paginated teacher list
- `PUT /api/admin/teachers/<id>/toggle` — Enable/disable teacher
- `GET /api/admin/students` — Paginated student list
- `PUT /api/admin/students/<id>/toggle` — Enable/disable student
- `GET /api/admin/all-pending` — Pending withdrawal requests
- `POST /api/admin/complete/<id>` — Complete and disburse withdrawal
