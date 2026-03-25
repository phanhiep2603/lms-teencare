# LMS – Learning Management System

A mini LMS web application for managing Students, Parents, Classes, and Subscriptions.

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Backend  | NestJS 10, TypeScript 5, TypeORM 0.3, PostgreSQL |
| Frontend | React 18, TypeScript, Vite 5, React Router v6   |
| Database | PostgreSQL 16                                   |
| DevOps   | Docker, Docker Compose, Nginx                   |

---

## Quick Start (Docker)

```bash
git clone https://github.com/phanhiep2603/lms-teencare.git && cd lms-teencare

# Build and start all services
docker compose up --build

# Or run in background
docker compose up --build -d
```

| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:3000            |
| Backend   | http://localhost:3001            |
| Swagger   | http://localhost:3001/api/docs   |

```bash
# Stop
docker compose down

# Reset database (removes volumes)
docker compose down -v
```

---

## Local Development

```bash
# Backend
cd BE
cp .env.example .env   # edit DB credentials if needed
npm install
npm run start:dev      # runs on :3001, hot-reload

# Frontend (separate terminal)
cd FE
npm install
npm run dev            # runs on :3000, proxies /api to :3001

# Seed database (requires postgres running)
cd BE && npm run seed
```

---

## Database Schema

```
┌──────────────┐        ┌──────────────────────┐
│   parents    │        │       students        │
├──────────────┤        ├──────────────────────┤
│ id (UUID PK) │──1:N──>│ id (UUID PK)          │
│ name         │        │ name                  │
│ phone        │        │ dob (date)            │
│ email        │        │ gender (enum)         │
│ created_at   │        │ current_grade         │
│ updated_at   │        │ parent_id (FK)        │
└──────────────┘        │ created_at            │
                        └──────────────────────┘
                                  | 1
                       +----------+------------------+
                       | N                           | N
              +--------v----------+       +----------v--------+
              | class_registrations|       |   subscriptions   |
              +-------------------+       +-------------------+
              | id (UUID PK)      |       | id (UUID PK)       |
              | class_id (FK)     |       | student_id (FK)    |
              | student_id (FK)   |       | package_name       |
              | created_at        |       | start_date         |
              +-------------------+       | end_date           |
                       | N                | total_sessions     |
              +--------v----------+       | used_sessions      |
              |      classes      |       | created_at         |
              +-------------------+       +-------------------+
              | id (UUID PK)      |
              | name              |
              | subject           |
              | day_of_week (enum)|
              | time_slot         |  "HH:MM-HH:MM"
              | teacher_name      |
              | max_students      |
              | created_at        |
              +-------------------+
```

### Enums
- `day_of_week`: `Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday`
- `gender`: `male | female | other`

---

## API Reference

All successful responses are wrapped:
```json
{ "success": true, "data": {}, "message": "OK" }
```
Error responses:
```json
{ "success": false, "statusCode": 400, "message": "...", "path": "...", "timestamp": "..." }
```

### Parents

| Method | Endpoint            | Body                     | Description              |
|--------|---------------------|--------------------------|--------------------------|
| POST   | `/api/parents`      | `{name, phone, email}`   | Create parent            |
| GET    | `/api/parents`      | —                        | List all (with students) |
| GET    | `/api/parents/:id`  | —                        | Detail + children list   |

### Students

| Method | Endpoint             | Body                                              | Description            |
|--------|----------------------|---------------------------------------------------|------------------------|
| POST   | `/api/students`      | `{name, dob, gender, current_grade, parent_id}`   | Create student         |
| GET    | `/api/students`      | —                                                 | List all (with parent) |
| GET    | `/api/students/:id`  | —                                                 | Detail + parent info   |

### Classes

| Method | Endpoint                  | Body / Query                                                        | Description                      |
|--------|---------------------------|---------------------------------------------------------------------|----------------------------------|
| POST   | `/api/classes`            | `{name, subject, day_of_week, time_slot, teacher_name, max_students}` | Create class                   |
| GET    | `/api/classes`            | —                                                                   | List all + `registered_count`    |
| GET    | `/api/classes?day=Monday` | `?day=<DayOfWeek>`                                                  | Filter by day of week            |
| GET    | `/api/classes/:id`        | —                                                                   | Detail + `registered_count`      |

### Class Registrations

| Method | Endpoint                               | Body             | Description                                     |
|--------|----------------------------------------|------------------|-------------------------------------------------|
| POST   | `/api/classes/:class_id/register`      | `{student_id}`   | Register student — full validation              |
| DELETE | `/api/registrations/:id`               | —                | Cancel; refunds session if cancelled > 24h before class |
| GET    | `/api/classes/:class_id/registrations` | —                | List registered students for a class            |
| GET    | `/api/students/:id/registrations`      | —                | List classes a student is registered for        |

**Registration validates (in order):**
1. Class exists
2. Class not full (`registered_count < max_students`)
3. Student exists
4. Student has valid subscription (`end_date >= today` AND `used_sessions < total_sessions`)
5. No duplicate registration for same class
6. No schedule conflict (same `day_of_week` + overlapping `time_slot`)

**Register response includes session info:**
```json
{
  "id": "uuid",
  "class_id": "uuid",
  "student_id": "uuid",
  "created_at": "2026-03-25T...",
  "sessions_remaining": 7,
  "sessions_used": 3,
  "total_sessions": 10
}
```

**Cancellation policy:**
- Cancel **> 24h** before class start → delete registration + `used_sessions - 1` (refund)
- Cancel **< 24h** before class start → delete registration only, no refund

### Subscriptions

| Method | Endpoint                          | Body                                                           | Description                   |
|--------|-----------------------------------|----------------------------------------------------------------|-------------------------------|
| POST   | `/api/subscriptions`              | `{student_id, package_name, start_date, end_date, total_sessions}` | Create package           |
| GET    | `/api/subscriptions/:id`          | —                                                              | Status: used vs total         |
| PATCH  | `/api/subscriptions/:id/use`      | —                                                              | Manually use 1 session        |
| GET    | `/api/students/:id/subscriptions` | —                                                              | All subscriptions for student |

---

## Frontend Routes

| Route             | Page              | Features                                                       |
|-------------------|-------------------|----------------------------------------------------------------|
| `/schedule`       | Weekly Schedule   | 7-day grid, registered/max spots, Detail + Register per class  |
| `/parents`        | Parents           | Create form, list with "View" link                             |
| `/parents/:id`    | Parent Detail     | Contact info + children table with links                       |
| `/students`       | Students          | Create form (parent dropdown), list with "View" link           |
| `/students/:id`   | Student Detail    | Info, class registrations (with Cancel button), subscriptions  |
| `/classes`        | Classes           | Create form, list with registered/max + Detail link            |
| `/classes/:id`    | Class Detail      | Class info, capacity bar, registered students list             |
| `/subscriptions`  | Subscriptions     | Create package + independent status viewer with progress bar   |

---

## Seed Data

```bash
cd BE && npm run seed
```

| Entity        | Records                                                                             |
|---------------|-------------------------------------------------------------------------------------|
| Parents       | Nguyen Van An (`0901234567`), Tran Thi Bich (`0912345678`)                          |
| Students      | Nguyen Van Minh (Grade 6), Nguyen Thi Lan (Grade 4), Tran Van Duc (Grade 7)         |
| Classes       | Math (Mon 08:00-09:30), English (Wed 14:00-15:30), Physics (Fri 09:00-10:30)        |
| Subscriptions | 3 packages (one per student), varying used_sessions                                 |

> Tables are auto-created via TypeORM `synchronize: true` in development.

---

## Sample curl Requests

```bash
BASE=http://localhost:3001

# 1. Create Parent
curl -s -X POST $BASE/api/parents \
  -H "Content-Type: application/json" \
  -d '{"name":"Nguyen Van An","phone":"0901234567","email":"an@example.com"}' | jq

# 2. Create Student (replace PARENT_ID)
curl -s -X POST $BASE/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Minh","dob":"2012-03-15","gender":"male","current_grade":"6","parent_id":"PARENT_ID"}' | jq

# 3. Create Class
curl -s -X POST $BASE/api/classes \
  -H "Content-Type: application/json" \
  -d '{"name":"Math A1","subject":"Mathematics","day_of_week":"Monday","time_slot":"08:00-09:30","teacher_name":"Mr. Tuan","max_students":15}' | jq

# 4. Create Subscription (replace STUDENT_ID)
curl -s -X POST $BASE/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"student_id":"STUDENT_ID","package_name":"Standard 10","start_date":"2026-01-01","end_date":"2026-12-31","total_sessions":10}' | jq

# 5. Register student to class (replace CLASS_ID, STUDENT_ID)
curl -s -X POST $BASE/api/classes/CLASS_ID/register \
  -H "Content-Type: application/json" \
  -d '{"student_id":"STUDENT_ID"}' | jq
# Response includes: sessions_remaining, sessions_used, total_sessions

# 6. Get classes on Monday
curl -s "$BASE/api/classes?day=Monday" | jq

# 7. Get class with registration count
curl -s $BASE/api/classes/CLASS_ID | jq

# 8. Get registered students for a class
curl -s $BASE/api/classes/CLASS_ID/registrations | jq

# 9. Cancel registration (replace REG_ID)
curl -s -X DELETE $BASE/api/registrations/REG_ID | jq
# Response: { message: "...", refunded: true|false }

# 10. Get student subscriptions
curl -s $BASE/api/students/STUDENT_ID/subscriptions | jq

# 11. Use 1 session manually
curl -s -X PATCH $BASE/api/subscriptions/SUB_ID/use | jq
```

---

## Project Structure

```
LMS/
├── BE/                                   # NestJS Backend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── parents/                  # CRUD + children relation
│   │   │   ├── students/                 # CRUD + parent relation
│   │   │   ├── classes/                  # CRUD + registered_count aggregation
│   │   │   ├── registrations/            # Register/cancel + all business rules
│   │   │   └── subscriptions/            # Package management
│   │   ├── common/
│   │   │   ├── filters/                  # HttpExceptionFilter: { success: false }
│   │   │   └── interceptors/             # ResponseInterceptor: { success: true, data }
│   │   ├── database/
│   │   │   ├── seed.ts                   # seedDatabase() function
│   │   │   └── seed.run.ts               # Standalone runner (npm run seed)
│   │   ├── app.module.ts
│   │   └── main.ts                       # Bootstrap, Swagger, CORS, ValidationPipe
│   ├── Dockerfile                        # Multi-stage: builder -> production
│   ├── .env / .env.example
│   └── package.json
│
├── FE/                                   # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ParentsPage.tsx           # List + create
│   │   │   ├── ParentDetailPage.tsx      # Detail + children
│   │   │   ├── StudentsPage.tsx          # List + create
│   │   │   ├── StudentDetailPage.tsx     # Detail + registrations + subscriptions
│   │   │   ├── ClassesPage.tsx           # List + create + registered_count
│   │   │   ├── ClassDetailPage.tsx       # Detail + registered students
│   │   │   ├── SchedulePage.tsx          # 7-day grid + register modal
│   │   │   └── SubscriptionsPage.tsx     # Create + status viewer
│   │   ├── components/
│   │   │   ├── Layout.tsx                # Navbar + <Outlet>
│   │   │   ├── parents/                  # CreateParentForm, ParentList
│   │   │   ├── students/                 # CreateStudentForm, StudentList
│   │   │   ├── classes/                  # CreateClassForm
│   │   │   └── schedule/                 # WeeklySchedule, RegisterModal
│   │   ├── services/                     # Typed Axios API layer
│   │   │   ├── api.ts                    # Axios instance + error interceptor
│   │   │   ├── parent.service.ts
│   │   │   ├── student.service.ts
│   │   │   ├── class.service.ts
│   │   │   ├── registration.service.ts
│   │   │   └── subscription.service.ts
│   │   ├── types/index.ts                # All shared TypeScript interfaces
│   │   └── index.css
│   ├── nginx.conf                        # SPA fallback + /api reverse proxy
│   ├── Dockerfile                        # Multi-stage: builder -> nginx:alpine
│   └── package.json
│
├── docker-compose.yml                    # postgres + backend + frontend
├── postman_collection.json               # Full collection with auto-save vars + tests
└── README.md
```

---

## Docker Architecture

```
Browser :3000
    |
    v
[nginx :80]  ←── static React build
    |
    └── /api/* ──proxy──> [backend :3001]
                                |
                         [postgres :5432]
```

All services share a Docker bridge network. `backend` and `postgres` are resolved by service name (Docker internal DNS). The nginx container serves static files directly and proxies only `/api` requests to the backend.
