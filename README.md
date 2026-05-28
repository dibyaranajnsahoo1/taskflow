# ⚡ TaskFlow — Production-Ready Task Management App

A complete full-stack MERN task management application built for submission/portfolio use. Features JWT authentication, role-based access control, a drag-and-drop Kanban board, calendar view, dark mode, analytics charts, Swagger docs, unit tests, Docker support, and deployment configs for Vercel, Render, and Railway.

---

## ✨ Feature Checklist

| Feature | Status |
|---|---|
| JWT Auth (register / login / refresh / logout) | ✅ |
| Role-based access (User vs Admin) | ✅ |
| Task CRUD + bulk actions | ✅ |
| Kanban board (drag & drop) | ✅ |
| Calendar view by due date | ✅ |
| Dashboard with charts | ✅ |
| Search, filters, sorting, pagination | ✅ |
| Activity log | ✅ |
| Dark mode toggle | ✅ |
| Admin Panel (user management, roles, platform stats) | ✅ |
| Swagger API docs | ✅ |
| Postman collection | ✅ |
| Unit tests (Jest + Supertest) | ✅ |
| Docker + docker-compose | ✅ |
| Deployment configs (Vercel, Render, Railway) | ✅ |
| Seed script (first admin user) | ✅ |

---

## 🛡 Role-Based Access Control

| Action | User | Admin |
|---|---|---|
| Manage own tasks | ✅ | ✅ |
| View own profile & activity | ✅ | ✅ |
| Change own password | ✅ | ✅ |
| Access Admin Panel `/admin` | ❌ | ✅ |
| View all users | ❌ | ✅ |
| View all tasks (platform-wide) | ❌ | ✅ |
| Change any user's role | ❌ | ✅ |
| Activate / deactivate users | ❌ | ✅ |
| Delete any user + cascade | ❌ | ✅ |
| View platform stats | ❌ | ✅ |

---

## 🖥 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| DnD | @dnd-kit/core + sortable |
| Backend | Node.js + Express.js |
| Auth | JWT (access + refresh tokens) + bcryptjs |
| Database | MongoDB + Mongoose |
| Security | Helmet, express-rate-limit, mongo-sanitize |
| Logging | Winston |
| API Docs | Swagger / OpenAPI 3.0 |
| Testing | Jest + Supertest |
| DevOps | Docker + docker-compose + nginx |

---

## 📁 Folder Structure

```
taskflow/
├── client/                        # React + Vite frontend
│   ├── src/
│   │   ├── api/                   # Axios instance + auto refresh interceptor
│   │   ├── components/
│   │   │   ├── tasks/             # TaskCard, TaskModal
│   │   │   └── ui/                # Badge, Avatar, Spinner, ConfirmDialog,
│   │   │                          # DarkModeToggle, EmptyState
│   │   ├── context/               # AuthContext, TaskContext, ThemeContext
│   │   ├── hooks/                 # useDebounce, useAnalytics, useLocalStorage
│   │   ├── layouts/               # DashboardLayout (sidebar + topnav)
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx      # Stats + charts + recent tasks
│   │   │   ├── Tasks.jsx          # List view + filters + bulk actions
│   │   │   ├── Kanban.jsx         # Drag-and-drop board
│   │   │   ├── CalendarView.jsx   # Due date calendar
│   │   │   ├── Activity.jsx       # Activity log
│   │   │   ├── Profile.jsx        # Profile + password + role badge
│   │   │   ├── AdminPanel.jsx     # User table + tasks tab (admin only)
│   │   │   └── NotFound.jsx       # 404 page
│   │   ├── routes/                # PrivateRoute, PublicRoute, AdminRoute
│   │   ├── styles/                # globals.css (Tailwind + dark mode)
│   │   └── utils/                 # helpers.js, validations.js
│   ├── vercel.json
│   ├── nginx.conf
│   └── Dockerfile
│
├── server/                        # Express backend
│   ├── config/                    # db.js, swagger.js
│   ├── controllers/
│   │   ├── authController.js      # register, login, refresh, logout, profile
│   │   ├── taskController.js      # CRUD, bulk, analytics
│   │   ├── userController.js      # profile update, password, activity
│   │   └── adminController.js     # user mgmt, role change, platform stats
│   ├── middleware/
│   │   ├── auth.js                # protect, adminOnly
│   │   └── errorHandler.js        # centralized error handler
│   ├── models/
│   │   ├── User.js                # name, email, password, role, avatar, isActive
│   │   ├── Task.js                # title, desc, status, priority, dueDate, tags
│   │   └── Activity.js            # activity log entries
│   ├── routes/
│   │   ├── auth.js                # /api/auth/*
│   │   ├── tasks.js               # /api/tasks/*
│   │   ├── users.js               # /api/users/*
│   │   └── admin.js               # /api/admin/* (adminOnly)
│   ├── tests/
│   │   ├── auth.test.js           # 15 auth tests
│   │   ├── tasks.test.js          # 20 task tests
│   │   ├── admin.test.js          # 15 admin RBAC tests
│   │   ├── middleware.test.js     # error handler + jwt utils tests
│   │   └── helpers/               # db.js, factory.js
│   ├── utils/
│   │   ├── generateToken.js       # access + refresh token generation
│   │   ├── logger.js              # Winston logger
│   │   └── seed.js                # Admin + sample data seeder
│   ├── validators/                # express-validator chains
│   ├── jest.config.js
│   ├── render.yaml
│   ├── railway.toml
│   └── Dockerfile
│
├── docker-compose.yml
├── TaskFlow.postman_collection.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas account

### Option A — Docker (Recommended)
```bash
cd taskflow
cp server/.env.example server/.env
# Edit server/.env — set JWT_SECRET and JWT_REFRESH_SECRET

docker-compose up --build
```
App → http://localhost  
API → http://localhost:5000/api/health  
Swagger → http://localhost:5000/api-docs

### Option B — Manual
```bash
# Terminal 1 — Backend
cd server
cp .env.example .env          # Fill in your values
npm install
npm run seed                  # Creates admin user + sample tasks
npm run dev                   # Starts on :5000

# Terminal 2 — Frontend
cd client
cp .env.example .env
npm install
npm run dev                   # Starts on :5173
```

---

## 🌱 Seed Script

Creates the first admin user and 7 sample tasks automatically.

```bash
cd server && npm run seed
```

Default admin credentials:
```
Email:    admin@taskflow.com
Password: Admin@12345
```

> Change these immediately after first login via Profile Settings.

---

## 🔑 Environment Variables

### `server/.env`

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Access token secret (32+ chars) | — |
| `JWT_EXPIRE` | Access token expiry | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token secret (32+ chars) | — |
| `JWT_REFRESH_EXPIRE` | Refresh token expiry | `7d` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |

### `client/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

---

## 📡 API Endpoints

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | ❌ | Register new user |
| POST | `/login` | ❌ | Login, returns tokens |
| GET | `/profile` | ✅ | Current user profile |
| POST | `/refresh` | ❌ | Refresh access token |
| POST | `/logout` | ✅ | Logout + invalidate token |

### Tasks — `/api/tasks`
| Method | Path | Description |
|---|---|---|
| GET | `/` | Get tasks (filter/sort/paginate) |
| POST | `/` | Create task |
| GET | `/:id` | Get single task |
| PUT | `/:id` | Update task |
| DELETE | `/:id` | Delete task |
| PATCH | `/:id/status` | Update status only |
| POST | `/bulk` | Bulk delete / bulk status |
| GET | `/analytics` | Status + priority + weekly charts |

#### Task query params
`status`, `priority`, `search`, `tags`, `sortBy`, `sortOrder`, `page`, `limit`, `startDate`, `endDate`

### Users — `/api/users`
| Method | Path | Description |
|---|---|---|
| PUT | `/profile` | Update name / avatar |
| PUT | `/password` | Change password |
| GET | `/activity` | Paginated activity log |

### Admin — `/api/admin` _(admin role required)_
| Method | Path | Description |
|---|---|---|
| GET | `/stats` | Platform-wide stats |
| GET | `/users` | All users (search, role filter, paginated) |
| GET | `/users/:id` | User detail + their task stats |
| PUT | `/users/:id/role` | Change user role |
| PATCH | `/users/:id/status` | Toggle active/inactive |
| DELETE | `/users/:id` | Delete user + cascade tasks |
| GET | `/tasks` | All platform tasks |

---

## 🧪 Running Tests

```bash
cd server
npm test               # Run all tests + coverage report
npm run test:watch     # Watch mode
```

Requires a local MongoDB instance on port 27017, or set `TEST_MONGO_URI` in env.

Coverage includes:
- Auth routes (register, login, refresh, profile, logout)
- Task routes (CRUD, filters, pagination, bulk ops, analytics)
- Admin routes (RBAC, role change, toggle, delete, stats)
- Middleware (error handler, admin guard, JWT utils)

---

## 🌙 Dark Mode

Click the **moon/sun icon** in the top navbar to toggle. Preference is saved to `localStorage` and respects OS theme on first visit.

---

## 📬 Postman Collection

Import `TaskFlow.postman_collection.json` into Postman.

1. Run **Register** or **Login** — tokens are auto-saved to collection variables
2. All subsequent requests use `{{accessToken}}` automatically
3. `{{taskId}}` is auto-saved when you run **Create Task**

---

## 🐋 Docker

```bash
# Start all services (MongoDB + API + Frontend)
docker-compose up --build -d

# Stop
docker-compose down

# View logs
docker-compose logs -f server
```

---

## 🌐 Deployment

### Frontend → Vercel
1. Push `client/` to GitHub
2. Import in Vercel dashboard
3. Build command: `npm run build` | Output: `dist`
4. Add env var: `VITE_API_URL=https://your-api.render.com/api`

### Backend → Render
1. Push `server/` to GitHub
2. New Web Service → set root to `server/`
3. Build: `npm install` | Start: `npm start`
4. Add all env vars from `.env.example`
5. `render.yaml` is included for auto-deploy config


### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Create DB user + whitelist `0.0.0.0/0`
3. Copy connection string → set as `MONGO_URI`
