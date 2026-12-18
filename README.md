# MovieMania Frontend (React + Vite)

React + Vite single-page application for **MovieMania**, migrated from the legacy static HTML/CSS/JS frontend (preserved on Git branch `backup/legacy-html-frontend`).

## Architecture

- **`src/services/apiClient.js`** — Centralized `fetch` wrapper reading `VITE_API_BASE_URL`, injecting `Authorization: Bearer <token>` from `sessionStorage`, and building authenticated download URLs.
- **`src/services/api.js`** — Typed endpoint functions for all public (`GET /api/movies`, `GET /api/series`, `GET /api/series/:id`) and admin (`POST /api/admin/login`, `/api/profile`, `/api/sessions`, `/api/admins`, `/upload-poster`, `/api/movies`, `/update/movie/:id`, `/api/delete/movie`, `/api/series`, `/api/series/:id`, `/api/stats`, `/api/notifications`, `/api/backup/*`) backend routes.
- **`src/context/AuthContext.jsx`** — Admin session state (`sessionStorage` keys: `jwt_token`, `admin_auth`, `admin_user`), login/logout, and role profile loading.
- **`src/components/`** — Reusable UI (`Header`, `Footer`, `SearchBar`, `LoadingOverlay`, `MovieCard`, `SkeletonCard`, `Pagination`, `SocialIcons`) and admin panels (`src/components/admin/`).
- **`src/pages/`** — Public pages (`HomePage`, `CategoryPage`, `MovieDetailPage`, `EpisodesPage`, `AboutPage`, `ContactPage`, `DonatePage`, `FollowPage`, `MaintenancePage`, `NotFoundPage`) and admin pages (`AdminLoginPage`, `AdminForgotPasswordPage`, `AdminDashboardPage`).
- **`src/styles/`** — Tailwind CSS (`tailwind.css`), public theme (`main.css`), and scoped admin theme (`admin-style.css`).

## Environment Variables

Copy `.env.example` to `.env` and configure the backend URL:

```env
VITE_API_BASE_URL=https://moviemania-backend-31wk.onrender.com
```

## Startup Instructions

### 1. Start the Backend (`MovieMania-Backend/backend`)

```powershell
cd "..\MovieMania-Backend\backend"
node server.js
```

Runs on `http://localhost:3000`.

### 2. Start the Frontend (`MovieMania-Frontend-main`)

```powershell
npm install
npm run dev
```

Runs on `http://localhost:5173`.

### 3. Production Build

```powershell
npm run build
npm run preview
```
