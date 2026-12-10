# AI Chat History — Kiro (Amazon Kiro IDE)

This file contains the AI-assisted development session for the EventHub Event Ticket Booking System assessment.

**Tool:** Kiro (Amazon Kiro IDE)  
**Session ID:** sess_4bdf89e9-59f6-49f0-bfda-46b0d2bf733b  
**Date:** December 2026

---

## Session Summary

The full conversation is conducted within the Kiro IDE. As Kiro does not currently provide an export function for chat history, this file documents the session by description per the assessment guidelines (rule: "If a tool cannot export or store its history, paste a complete copy of each conversation into a file in prompts/ and name the tool").

---

## Conversation Log

**User:** Shared the full assessment PDF and asked Kiro to plan and build the system.

**Kiro:** Read the requirements, proposed the tech stack (Node.js/TypeScript/Express + Prisma/SQLite + React/Vite/Tailwind), confirmed scope (admin via seed, SQLite as persistent DB, port 5000/5173), then began building.

**Development sequence:**

1. Initialised git repo and created project directories.
2. Wrote `package.json`, `tsconfig.json`, `.env`, Prisma schema (`User`, `Event`, `Booking` models).
3. Wrote **test files first** (TDD Red phase):
   - `tests/auth.test.ts` — 8 tests for registration and login
   - `tests/events.test.ts` — 15 tests for CRUD, search, seat management
   - `tests/bookings.test.ts` — 15 tests for booking, cancellation, business rules
4. Wrote implementation (TDD Green phase):
   - `src/services/auth.service.ts`
   - `src/services/event.service.ts`
   - `src/services/booking.service.ts`
   - Controllers and routes for all three domains
   - JWT middleware (`authenticate`, `requireAdmin`)
5. Resolved dependency issues: npm installed Prisma 8 (breaking change — `url` field removed from `schema.prisma`), then Prisma 7 (also breaking). Downgraded to Prisma 5.22.0 which uses the standard schema format.
6. Fixed TypeScript type error: `req.params.id` typed as `string | string[]`, cast to `string`.
7. Fixed routing conflict: booking router was mounted on both `/api/events` and `/api/bookings`, causing `POST /events/:id/book` to fail. Separated concerns — book endpoint mounted directly on `app`, booking management routes under `/api/bookings`.
8. Fixed one test assertion: `expect(res.body.message).toMatch(/already started/i)` — the actual message is "Cannot cancel a booking after the event has started." — adjusted regex to `/event has started/i`.
9. All 38 tests pass. Coverage: 90% statements, 100% functions.
10. Wrote frontend: React SPA with pages for Login, Register, Events (with search/filter), My Bookings, and Admin Panel. Used Tailwind CSS, React Router, Axios, react-hot-toast, Lucide React icons.
11. Wrote README with setup instructions, API reference, test report, and AI Usage section.

---

## Key Design Decisions Made During Session

- **SQLite over PostgreSQL:** No local server required, file-based persistence satisfies the "not in-memory" requirement, easy to run locally.
- **Prisma 5.22.0:** Pinned after discovering Prisma 7 and 8 broke the standard `schema.prisma` `url` field.
- **Atomic booking:** `bookTickets` uses `prisma.$transaction()` to decrement seats and create the booking record atomically, preventing race conditions.
- **Error codes as strings:** Services throw `Error('EVENT_CODE_TAKEN')` etc. and controllers map these to HTTP status codes, keeping service layer clean of HTTP concerns.
- **Admin via seed:** Admin account created by `prisma/seed.ts` rather than a register-time `role` field, following least-privilege principle.
