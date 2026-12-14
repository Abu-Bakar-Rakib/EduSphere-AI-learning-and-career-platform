# ⚛️ EduSphere — React 19 + Vite Frontend

EduSphere AI-Powered Learning & Career Studio client-side application built with **React 19**, **Vite 7**, **React Router 7**, **Framer Motion**, and **Recharts**.

---

## 🚀 Tech Stack

| Library | Version | Purpose |
| :--- | :---: | :--- |
| **React** | 19.2.0 | Next-generation declarative UI architecture |
| **Vite** | 7.2.4 | High-performance build tool and instant Hot Module Replacement (HMR) |
| **React Router** | 7.11.0 | Nested client routing and role-guarded routes (`ProtectedRoute.jsx`) |
| **Framer Motion** | 12.29.2 | Physics-based animations and micro-interactions |
| **Recharts** | 3.7.0 | Responsive data visualizations for analytics & metrics |
| **Lucide React** | 0.562.0 | Vector icon collection |
| **Axios** | 1.13.2 | HTTP client with automatic JWT token attachment |
| **jwt-decode** | 4.0.0 | Client-side JWT payload inspection |
| **SockJS & Stomp** | 1.6 / 2.3 | Live WebSocket connectivity for real-time notifications |

---

## 📁 Architecture & Directories

```text
edusphere-frontend/
├── public/                 # Static public assets
├── src/
│   ├── api/                # Modular Axios API service integrations
│   │   ├── authApi.js      # Login, registration, OTP endpoints
│   │   ├── courseApi.js    # Public courses, filtering, curriculum
│   │   ├── studentApi.js   # Enrollments, lectures, notes, discussions
│   │   ├── teacherApi.js   # Course studio, lectures, revenue
│   │   ├── adminApi.js     # Moderation, reports, payouts
│   │   └── ...
│   ├── auth/               # AuthContext & ProtectedRoute guards
│   ├── components/         # Modular, reusable UI components
│   │   ├── common/         # Navbar, Footer, Buttons, Modals, Breadcrumbs
│   │   ├── gamification/   # StreakBadge, ActivityHeatmap (52-week SVG), BadgesShowcase
│   │   ├── interactive/    # LectureQA (threaded discussions), LectureNotes (timestamp seek)
│   │   ├── Admin/          # Admin navigation and analytics cards
│   │   └── teacher/        # Course and lecture authoring components
│   ├── pages/              # 40+ Role-Based Application Pages
│   │   ├── Home.jsx        # Landing page with hero banner & featured courses
│   │   ├── BrowseCourses.jsx # Filterable course directory
│   │   ├── LecturePlayer.jsx # Anti-skip video player with Q&A and notes
│   │   ├── PaymentPage.jsx # Checkout with live coupon validation
│   │   ├── CertificateVerificationPage.jsx # Public certificate lookup & verification
│   │   ├── Profile.jsx     # Student profile, streaks, heatmap & trophies
│   │   ├── TeacherDashboard.jsx # Instructor studio & metrics
│   │   └── admin/          # Admin oversight, users, payments, reports
│   ├── App.jsx             # Top-level route switch
│   ├── main.jsx            # React 19 root bootstrap
│   └── index.css           # Global CSS variables, glassmorphism design tokens & themes
├── package.json
└── vite.config.js
```

---

## ⚡ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the `edusphere-frontend/` directory:
```env
VITE_API_URL=http://localhost:8080
```

### 3. Run Development Server
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### 4. Build for Production
```bash
npm run build
```
Creates an optimized production bundle in the `dist/` directory.

---

## 🎨 Design System

- **Glassmorphism**: Translucent card containers with subtle borders and blurred backdrop filters.
- **Dual Theming**: Full Dark Mode and Light Mode support controlled via `data-theme` attribute and CSS custom properties.
- **Mobile First**: Dynamic breakpoints adapting seamlessly across smartphones, tablets, and desktop workstations.
