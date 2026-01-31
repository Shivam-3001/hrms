# HRMS Lite

A lightweight **Human Resource Management System** for managing employee records and daily attendance. Built as a full-stack web application with a Spring Boot API and React frontend.

---

## Features

### Core

| Area | Features |
|------|----------|
| **Employee management** | Add employees (Employee ID, Full Name, Email, Department), view list, delete. Unique Employee ID and email with server-side validation. |
| **Attendance management** | Mark attendance per employee (Date + Present/Absent), view attendance records per employee. One record per employee per date. |

### Bonus

- **Filter attendance by date** — On each employee’s page, filter attendance by “From” and “To” date.
- **Total present days per employee** — Shown on the employee detail page and in the employees list (“Present days” column).
- **Dashboard summary** — Home page shows total employees and total attendance records; employees table includes present-day counts.

### Technical

- **Backend**: RESTful APIs, validation (required fields, email format, duplicate Employee ID/email), structured error responses and HTTP status codes (400, 404, 409, 500).
- **Frontend**: Clean layout, reusable components, loading / empty / error states, responsive UI.

---

## Tech stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | Java 17, Spring Boot 3.2, Spring Data JPA, Bean Validation |
| **Database** | H2 (file-based; no external DB required) |
| **Frontend** | React 19, Vite, React Router |
| **API** | REST JSON; CORS configurable for deployment |

---

## Project structure

```
hrms/
├── hrms-api/                 # Spring Boot backend
│   ├── src/main/java/.../
│   │   ├── config/            # CORS, etc.
│   │   ├── controller/        # REST controllers
│   │   ├── dto/               # Request/response DTOs
│   │   ├── entity/            # JPA entities (Employee, Attendance)
│   │   ├── exception/         # Global exception handler
│   │   ├── repository/       # JPA repositories
│   │   └── service/           # Business logic
│   └── src/main/resources/
│       └── application.properties
├── hrms-web/                 # React frontend
│   ├── src/
│   │   ├── api/               # API client
│   │   ├── components/        # Reusable UI components
│   │   └── pages/             # Employees, Employee detail (attendance)
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Backend**: JDK 17 or higher  
- **Frontend**: Node.js 18+ and npm  

---

## Run locally

### 1. Backend (hrms-api)

```bash
cd hrms-api
./gradlew bootRun
```

- API base: **http://localhost:8080**
- H2 console: **http://localhost:8080/h2-console**  
  - JDBC URL: `jdbc:h2:file:./data/hrmsdb`  
  - User: `sa`  
  - Password: *(leave empty)*  

### 2. Frontend (hrms-web)

```bash
cd hrms-web
npm install
npm run dev
```

- App: **http://localhost:5173**
- In dev, API calls are proxied to `http://localhost:8080` (no `VITE_API_URL` needed).

### 3. Production build (frontend)

```bash
cd hrms-web
npm run build
```

Output is in `hrms-web/dist`. For production, set the backend URL when building:

```bash
VITE_API_URL=https://your-api.onrender.com npm run build
```

---

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/employees` | List all employees. Query: `summary=true` to include `totalPresentDays`. |
| GET | `/api/employees/{id}` | Get one employee. |
| POST | `/api/employees` | Create employee. Body: `employeeId`, `fullName`, `email`, `department`. |
| DELETE | `/api/employees/{id}` | Delete employee (and their attendance). |
| GET | `/api/employees/{id}/attendance` | List attendance. Query: `fromDate`, `toDate` (optional, ISO date). |
| POST | `/api/employees/{id}/attendance` | Mark attendance. Body: `date` (ISO), `status`: `PRESENT` or `ABSENT`. |
| GET | `/api/dashboard/summary` | Dashboard counts: `totalEmployees`, `totalAttendanceRecords`. |

Errors return JSON: `{ "message": "..." }` with status 400 (validation), 404 (not found), 409 (conflict), or 500.

---

## Configuration

### Backend (application.properties / env)

| Property | Default | Description |
|----------|---------|-------------|
| `server.port` | 8080 | Server port. |
| `app.cors.allowed-origins` | `http://localhost:5173,http://localhost:3000` | Comma-separated origins for CORS. |

For production, set allowed origins (e.g. via env):

- **Render / Railway**: set `APP_CORS_ALLOWED_ORIGINS=https://your-app.vercel.app`  
- Spring Boot maps `APP_CORS_ALLOWED_ORIGINS` to `app.cors.allowed-origins`.

### Frontend (build-time env)

| Variable | When | Description |
|----------|------|-------------|
| `VITE_API_URL` | Production build | Backend base URL **without** `/api` (e.g. `https://hrms-api.onrender.com`). Omit in dev; Vite proxy is used. |

---

## Deployment

### Frontend (Vercel / Netlify)

1. Build command: `npm run build` (with `VITE_API_URL` set to your backend URL).
2. Publish the `dist` (or default build output) folder.
3. Set **VITE_API_URL** in the hosting dashboard to your deployed backend URL (no `/api`).

### Backend (Render / Railway)

1. Use the `hrms-api` directory as the app root.
2. Build: `./gradlew build` (or the platform’s Java/Gradle preset).
3. Run: `java -jar build/libs/hrms_api-*.jar` (or `./gradlew bootRun` if preferred).
4. Set **APP_CORS_ALLOWED_ORIGINS** to your frontend URL (e.g. `https://hrms-lite.vercel.app`).

After both are deployed, open the frontend URL; the app will call the backend and CORS will allow it.

---

## License

This project was built as a full-stack assignment. Use and modify as needed.
