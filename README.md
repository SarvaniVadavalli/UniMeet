# 🎓 UniMeet – Faculty Appointment Management System

<p align="center">
  <strong>A centralized platform for seamless student–faculty interaction and appointment management.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-5-black?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" />
</p>

---

## 📌 Overview

**UniMeet** is a full-stack web application designed to simplify and streamline the process of scheduling appointments between university students and faculty members.

Traditional faculty appointment management often involves emails, messages, and manual coordination, leading to scheduling conflicts, delayed communication, and inefficient time management.

UniMeet addresses these challenges through a centralized platform where students can discover faculty members, explore available appointment slots, and request appointments, while faculty members can manage their availability and handle appointment requests.

The platform also provides administrators with tools to oversee users and manage the system.

---

## ✨ Key Features

### 👨‍🎓 Student Module
- Secure registration and authentication.
- Browse and search faculty members.
- View faculty profiles and available appointment slots.
- Request faculty appointments.
- Track appointment status.
- Manage personal appointments.
- Receive appointment-related notifications.

### 👨‍🏫 Faculty Module
- Secure faculty authentication.
- Manage faculty profiles.
- Create and manage available appointment slots.
- View incoming appointment requests.
- Accept or reject appointment requests.
- Manage scheduled appointments.
- Track appointment history.

### 🛡️ Admin Module
- Dedicated administrator dashboard.
- Manage student and faculty accounts.
- Monitor system activities.
- Manage faculty information.
- Oversee appointment management.
- Access administrative statistics.

### ⚙️ System Features
- Role-based access control.
- JWT-based authentication.
- Password hashing using bcrypt.
- Appointment and availability management.
- Scheduling conflict validation.
- Responsive user interface.
- Protected API endpoints.
- Centralized error handling.
- API health monitoring.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js 19, JavaScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcryptjs |
| HTTP Client | Axios |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Security | Helmet, Express Rate Limit |
| Version Control | Git, GitHub |
| Deployment | Render, MongoDB Atlas |

---

## 🏗️ System Architecture

UniMeet follows a client-server architecture with a React frontend, Express backend, and MongoDB database.

```text
          ┌──────────────────────────┐
          │       Users              │
          │                          │
          │  Student | Faculty | Admin│
          └────────────┬─────────────┘
                       │
                       ▼
          ┌──────────────────────────┐
          │      React Frontend      │
          │                          │
          │  React + Vite + Tailwind │
          └────────────┬─────────────┘
                       │
                  REST APIs
                       │
                       ▼
          ┌──────────────────────────┐
          │     Express Backend      │
          │                          │
          │ Authentication & RBAC    │
          │ Business Logic           │
          │ API Routes & Controllers │
          └────────────┬─────────────┘
                       │
                       ▼
          ┌──────────────────────────┐
          │       MongoDB Atlas      │
          │                          │
          │       Database           │
          └──────────────────────────┘
```

---

## 📁 Project Structure

```text
UniMeet/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── ...
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run UniMeet locally.

### Prerequisites

Make sure you have installed:

- Node.js (22.12 or later recommended)
- npm
- Git
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/SarvaniVadavalli/UniMeet.git

cd UniMeet
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure the following variables:

```env
NODE_ENV=development
PORT=5000

MONGO_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=30d

FRONTEND_URL=http://localhost:5173

ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

---

## 🔐 Environment Variables

The backend uses environment variables to manage configuration and sensitive information.

| Variable | Description |
|---|---|
| NODE_ENV | Application environment |
| PORT | Backend server port |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret key used for JWT authentication |
| JWT_EXPIRES_IN | JWT expiration duration |
| FRONTEND_URL | Allowed frontend origin for CORS |
| ADMIN_NAME | Initial administrator name |
| ADMIN_EMAIL | Initial administrator email |
| ADMIN_PASSWORD | Initial administrator password |

**Important:** Never commit `.env` files, database credentials, or JWT secrets to GitHub.

---

## 🔌 API Overview

The backend exposes RESTful API endpoints for the application's core functionality.

| Module | Base Endpoint | Description |
|---|---|---|
| Authentication | `/api/auth` | Registration and login |
| Faculty | `/api/faculty` | Faculty information |
| Slots | `/api/slots` | Appointment slot management |
| Appointments | `/api/appointments` | Appointment operations |
| Notifications | `/api/notifications` | Notification management |
| Administration | `/api/admin` | Administrative operations |
| Search | `/api/search` | Search functionality |
| Issues | `/api/issues` | Issue management |

### Health Check

```http
GET /api/health
```

Returns the server status and database connection state.

---

## 🔒 Security

UniMeet incorporates several security mechanisms:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based authorization.
- Protected backend routes.
- Helmet security middleware.
- Express rate limiting.
- Environment-based configuration.
- CORS origin validation.
- Centralized error handling.

---

## 🌐 Deployment

UniMeet is configured to support production deployment using Render and MongoDB Atlas.

### Deployment Architecture

| Component | Platform |
|---|---|
| Source Code | GitHub |
| Frontend | React + Vite |
| Backend Hosting | Render |
| Database Hosting | MongoDB Atlas |

The Express production server serves the compiled React frontend, allowing both frontend and backend to run through a single Render Web Service.

### Render Configuration

**Build Command:**

```bash
cd frontend && npm ci && npm run build && cd ../backend && npm ci
```

**Start Command:**

```bash
cd backend && npm start
```

Configure the required environment variables in the Render dashboard before deploying.

---

## 🔮 Future Enhancements

- Email notifications and automated reminders.
- Calendar integration.
- Appointment rescheduling enhancements.
- Advanced analytics and reporting.
- Improved appointment tracking.
- Mobile application support.

---

## 👩‍💻 Contributors

| Name | Role |
|---|---|
| Vadavalli Sarvani | Developer |
| Shaik Zeeshaan Suhail | Contributor |
| Marisa Amith Ratna | Contributor |
| Bangari Sai Srujana | Contributor |
| N S Pavan Vybhav | Contributor |

---

## 📄 License

This project is licensed under the MIT License.

---

<p align="center">
  <strong>UniMeet — Connecting Students and Faculty, One Appointment at a Time.</strong>
  <br />
  Built with ❤️ using the MERN Stack.
</p>
