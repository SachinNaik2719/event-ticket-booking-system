# EventHub — Event Ticket Booking System

A full-stack event ticket booking application built with **Node.js/TypeScript**, **Express**, **Prisma + SQLite**, **React**, and **Tailwind CSS**.

## 🔗 Live Links

| | Link |
|---|---|
| 🌐 **Live App (Frontend)** | https://event-ticket-booking-system-sable-six.vercel.app |
| ⚙️ **Backend API (Render)** | https://event-ticket-booking-backend-6kaj.onrender.com |
| 📦 **GitHub Repository** | https://github.com/SachinNaik2719/event-ticket-booking-system |
| ✅ **CI/CD Pipeline** | https://github.com/SachinNaik2719/event-ticket-booking-system/actions |

> **Demo credentials:**
> - Admin: `admin@events.com` / `Admin@123`
> - User: `user@events.com` / `User@123`

---

## Table of Contents

- [Live Links](#-live-links)
- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [API Endpoints](#api-endpoints)
- [Business Rules](#business-rules)
- [Running Tests](#running-tests)
- [Test Report](#test-report)
- [My AI Usage](#my-ai-usage)

---

## Project Overview

EventHub lets users browse, search, and book tickets for upcoming events (concerts, conferences, sports, theatre). Admins can create, update, and delete events and manage seat capacity. All bookings are stored with a locked price snapshot and can be cancelled before the event starts.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 24, TypeScript 5, Express 5 |
| Database | SQLite (via Prisma 5 ORM) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Testing | Jest + Supertest + ts-jest |
| Frontend | React 19, Vite 6, TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |

---

## Screenshots

### Login Page
![Login Page](screenshots/01-login.png)

### Upcoming Events Dashboard
![Events Page](screenshots/02-events.png)

### My Bookings
![My Bookings](screenshots/03-my-bookings.png)

### Admin Panel
![Admin Panel](screenshots/04-admin-panel.png)

### Booking Flow
![Booking Flow](screenshots/05-booking.png)

---

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9
- Git

### Backend Setup

```bash
cd backend
npm install

# Run database migrations
npx prisma migrate deploy

# Seed the database (creates admin + sample events)
npx ts-node prisma/seed.ts

# Start the development server
npx ts-node-dev --respawn --transpile-only src/server.ts
```

**Create a `.env` file inside the `backend/` folder:**
```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
```

The backend runs on **http://localhost:5000**.

**Demo credentials (after seeding):**
- Admin: `admin@events.com` / `Admin@123`
- User: `user@events.com` / `User@123`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on **http://localhost:5173** and proxies all API calls to `http://localhost:5000`.

> **Note:** Start the backend first before opening the frontend in the browser.

---

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive JWT |

### Events
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/events` | Required | List all upcoming events |
| GET | `/api/events/search` | Required | Search by name, venue, category, date range, price range |
| POST | `/api/events` | Admin only | Create a new event |
| PUT | `/api/events/:id` | Admin only | Update an event |
| DELETE | `/api/events/:id` | Admin only | Delete an event |
| POST | `/api/events/:id/add-seats` | Admin only | Add seats to an event |

### Bookings
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/events/:id/book` | Required | Book tickets for an event |
| GET | `/api/bookings/me` | Required | Get current user's bookings |
| POST | `/api/bookings/:id/cancel` | Required | Cancel a booking |

---

## Business Rules

- **Unique event codes**: No two events may share an event code. Adding or updating with a duplicate code is rejected with a clear error.
- **Ticket count**: Must be a whole number ≥ 1 and ≤ seats available. Invalid requests are rejected and seats remain unchanged.
- **No past events**: Cannot book tickets for events whose date and time have already passed.
- **Booking record**: Stores user, event, ticket count, total price (locked at booking time), booking datetime, and status (confirmed/cancelled).
- **Cancellation**: Only the booking owner can cancel, only before the event starts, and only once. Seats are restored on cancellation.
- **Seat atomicity**: Seat decrements and booking creation happen in a single database transaction preventing race conditions.

---

## Running Tests

```bash
cd backend
npm test               # run all tests
npm run test:coverage  # run with coverage report
```

---

## Test Report

```
Test Suites: 3 passed, 3 total
Tests:       40 passed, 40 total

Coverage:
File               | % Stmts | % Branch | % Funcs | % Lines
-------------------|---------|----------|---------|--------
All files          |   90.07 |    74.56 |     100 |   90.07
 src/services      |   98.64 |    82.75 |     100 |   98.64
 src/controllers   |   80.91 |    60.41 |     100 |   80.91
 src/middleware    |   94.44 |      100 |     100 |   94.44
 src/routes        |     100 |      100 |     100 |     100
```

### Test Coverage Areas

- **Auth (8 tests):** Registration validation, duplicate email rejection, login with correct/wrong credentials.
- **Events (17 tests):** Admin-only creation, duplicate event code rejection, invalid category validation, upcoming-events filter, search by name/category/price/venue/date range, update with duplicate code guard, delete, add-seats, role enforcement.
- **Bookings (15 tests):** Booking with seat decrement, overselling rejection, past event rejection, total price calculation, user isolation on GET /me, cancel with seat restore, double-cancel prevention, ownership enforcement, post-event cancel prevention.

---

## My AI Usage

### Tools Used
- **Kiro (AI assistant by Amazon)** — the primary AI tool used throughout this assessment.

### How I Used It

**Architecture and planning:**
I described the requirements and asked Kiro to propose a tech stack, project structure, and routing design before writing any code. This compressed the initial design phase significantly.

**Scaffolding and boilerplate:**
Kiro generated the initial structure for `package.json`, `tsconfig.json`, Prisma schema, Express app setup, middleware, and route files. I reviewed each file and adjusted naming, error codes, and patterns to match my preferences.

**TDD cycle:**
Kiro wrote the test files (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`) before the implementation — matching the Red-Green-Refactor approach required by the assessment. I reviewed the test cases to ensure they correctly captured the business rules (e.g. the seat atomicity test, the double-cancel test).

**Debugging:**
When Prisma 7 and 8 broke backwards compatibility (they removed `url` from `schema.prisma` and changed the CLI interface entirely), I worked with Kiro to diagnose the error messages and choose the right version to pin to (Prisma 5.22.0).

**Frontend:**
Kiro generated the React components, context, and API client. I specified the design direction (indigo colour scheme, card-based layout, responsive grid) and reviewed the component structure for correctness.

### Reflection

Using Kiro accelerated the mechanical parts of the work substantially: environment setup, boilerplate, type definitions, and repetitive test scaffolding. The genuine engineering decisions — routing architecture, error code strategy, Prisma version resolution, TDD structure — still required deliberate thinking. The most valuable moment was when Kiro generated tests first; it forced me to think about the contracts between services before writing a line of implementation, which is exactly the point of TDD.

The dependency version conflicts (Prisma 7/8 breaking changes on a fresh npm install) were a real-world problem that no AI could have anticipated, and resolving them required reading error messages carefully and making a judgement call on which version to pin.
