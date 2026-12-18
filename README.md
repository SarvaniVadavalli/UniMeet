# Unimeet – Faculty Appointment Management System

Unimeet is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application that streamlines scheduling and office-hour appointments between university students and faculty members.

---

## 1. Project Overview

Students can browse faculty profiles, filter by department or availability, and request appointments on open time slots. Faculty members manage their availability windows, review incoming requests, and approve, reject, or complete meetings. Administrators oversee users, faculty accounts, appointments, and reported problems.

## 2. Key Features

- **Role-Based Authentication & Authorization**: JWT authentication with bcrypt password hashing and backend role enforcement (`STUDENT_ROLE`, `FACULTY_ROLE`, `ADMIN_ROLE`).
- **Atomic Slot Booking**: Uses MongoDB `findOneAndUpdate` on `AVAILABLE` future slots plus a partial unique index on active appointments to prevent double-booking race conditions.
- **Appointment Lifecycle**: Supports `PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`, and `CANCELLED` states with automatic slot release on rejection or cancellation.
- **Calendar Export**: Approved appointments can be exported as `.ics` calendar files directly from the browser.
- **In-App Notifications**: Automatic notifications for new slot openings, booking requests, approvals, rejections, and cancellations.
- **Problem Reporting**: Students and faculty can submit issue reports, which administrators can triage and update.
- **Light & Dark Theme**: System-aware light/dark/system theme toggle with persistent preference.

## 3. Roles & Responsibilities

- **Student (`STUDENT_ROLE`)**: Public self-registration, browse/search faculty, book open slots, edit pending agendas, cancel pending/approved appointments, export `.ics`, view notifications, report problems.
- **Faculty (`FACULTY_ROLE`)**: Created by an administrator; manage profile/expertise, create/delete availability slots, approve/reject/complete appointment requests, view upcoming schedule, report problems.
- **Admin (`ADMIN_ROLE`)**: Seeded once via environment variables; view platform analytics, create faculty/student accounts, delete non-admin users, monitor all appointments, export CSV reports, and manage reported problems.

## 4. Technology Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router 7, Axios, `date-fns`, `react-hot-toast`
- **Backend**: Node.js, Express 5, Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit`, `cors`, `dotenv`
- **Database**: MongoDB / MongoDB Atlas

## 5. Application Architecture

- **Single-Service Production Deployment**: Express serves the `/api/*` REST endpoints and, when `NODE_ENV=production`, serves the static Vite build from `frontend/dist` with an SPA fallback for client-side routes.
- **Security Layer**: `helmet` HTTP headers, origin-restricted `cors`, rate-limited `/api/auth` routes, `protect` JWT middleware, and `checkRole`/`adminOnly` route guards.

## 6. Folder Structure

```text
UI FullStack/
├── backend/
│   ├── config/          # Database and JWT configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, role, and error middleware
│   ├── models/          # Mongoose schemas (User, Faculty, TimeSlot, Appointment, Notification, Issue)
│   ├── routes/          # Express route definitions
│   ├── utils/           # Token generator and admin seeder
│   ├── .env.example     # Environment variable template
│   ├── package.json
│   └── server.js        # Express entry point
├── frontend/
│   ├── public/          # Static assets (favicon.svg)
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # AuthContext and ThemeContext
│   │   ├── pages/       # Route pages
│   │   ├── services/    # Axios API clients
│   │   └── utils/       # Date, label, and ICS helpers
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## 7. Prerequisites

- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas cluster)

## 8. Local Installation

1. Clone the repository and enter the project root:
   ```bash
   cd "UI FullStack"
   ```
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

## 9. Environment Variable Configuration

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/unimeet
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=30d
FRONTEND_URL=http://localhost:5173

# Optional: one-time initial admin creation (only used if no ADMIN_ROLE user exists)
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@university.edu
ADMIN_PASSWORD=replace_with_strong_password
```

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Port for the Express server (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWTs (required in production) |
| `JWT_EXPIRES_IN` | JWT expiration duration (default `30d`) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated |
| `ADMIN_NAME` | Initial admin display name (optional) |
| `ADMIN_EMAIL` | Initial admin email (optional, used only if no admin exists) |
| `ADMIN_PASSWORD` | Initial admin password, min 8 characters (optional) |

## 10. Running Locally

- **Start Backend** (from `backend/`):
  ```bash
  npm run dev
  ```
- **Start Frontend** (from `frontend/`):
  ```bash
  npm run dev
  ```

## 11. API Endpoints

### Health
- `GET /api/health` — Server and database health check

### Authentication (`/api/auth`)
- `POST /api/auth` — Register a new student account (`STUDENT_ROLE`)
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/profile` — Get current user profile (Protected)
- `PUT /api/auth/profile` — Update current user profile/password (Protected)
- `DELETE /api/auth/profile` — Delete current user account (Protected)
- `POST /api/auth/forgotpassword` — Request password reset (disabled in production without SMTP)
- `PUT /api/auth/resetpassword/:resettoken` — Reset password with token

### Faculty (`/api/faculty`)
- `GET /api/faculty` — List all faculty with profiles and upcoming available slots (Protected)
- `GET /api/faculty/:id` — Get faculty profile and slots (Protected)
- `PUT /api/faculty/profile` — Update faculty profile (Faculty only)

### Time Slots (`/api/slots`)
- `POST /api/slots` — Create an availability slot (Faculty only)
- `GET /api/slots/me` — Get current faculty slots (Faculty only)
- `DELETE /api/slots/:id` — Delete an unbooked slot (Faculty only)

### Appointments (`/api/appointments`)
- `POST /api/appointments` — Book an available slot (Student only)
- `GET /api/appointments/me` — Get appointments for the current user (Protected)
- `PATCH /api/appointments/:id/status` — Update status (`APPROVED`, `REJECTED`, `COMPLETED`, `CANCELLED`) (Faculty/Admin)
- `PATCH /api/appointments/:id/cancel` — Cancel own pending/approved appointment (Student only)
- `PATCH /api/appointments/:id/agenda` — Update agenda on a pending appointment (Student only)

### Notifications (`/api/notifications`)
- `GET /api/notifications` — Get user notifications (Protected)
- `PATCH /api/notifications/read-all` — Mark all notifications as read (Protected)
- `PATCH /api/notifications/:id/read` — Mark one notification as read (Protected)

### Search (`/api/search`)
- `GET /api/search?q=...` — Search faculty by name or department (Protected)

### Issues (`/api/issues`)
- `POST /api/issues` — Submit a problem report (Protected)
- `GET /api/issues/me` — Get current user's reports (Protected)
- `GET /api/issues` — Get all reports (Admin only)
- `PATCH /api/issues/:id` — Update report status (Admin only)

### Admin (`/api/admin`)
- `GET /api/admin/stats` — Get global counts (Admin only)
- `GET /api/admin/users` — List all users (Admin only)
- `POST /api/admin/users` — Create a faculty or student account (Admin only)
- `DELETE /api/admin/users/:id` — Delete a non-admin user (Admin only)
- `GET /api/admin/appointments` — List all appointments (Admin only)

## 12. Database Configuration

- `User`: Stores name, normalized email, bcrypt-hashed password, and role.
- `FacultyProfile`: Linked to `User` for department, title, bio, expertise, rating, and session count.
- `TimeSlot`: Faculty availability windows (`AVAILABLE` / `BOOKED`).
- `Appointment`: Links student, faculty, and slot with a partial unique index on `slotId` for active statuses (`PENDING`, `APPROVED`, `COMPLETED`).
- `Notification` & `Issue`: User alerts and problem reports.

## 13. Security Features

- Public registration strictly enforces `STUDENT_ROLE` regardless of request payload.
- Route-level `protect` and `checkRole`/`adminOnly` authorization middleware.
- `helmet` security headers and `express-rate-limit` on authentication routes.
- Escaped regex queries in search to prevent ReDoS/injection.
- No hardcoded admin passwords or exposed password reset tokens.
- Production error handler hides stack traces and internal error details.

## 14. Deployment (Render + MongoDB Atlas)

1. Create a **MongoDB Atlas** cluster, database user, and network access rule (allow Render or `0.0.0.0/0`), then copy the connection string.
2. Create a **Render Web Service** connected to your GitHub repository.
3. Configure the Render service:
   - **Build Command**:
     ```bash
     cd frontend && npm ci && npm run build && cd ../backend && npm ci
     ```
   - **Start Command**:
     ```bash
     cd backend && npm start
     ```
4. Add the environment variables in Render (`NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=30d`, `FRONTEND_URL`, and optionally `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` for first boot).
5. Verify deployment using `GET https://<your-service>.onrender.com/api/health`.

