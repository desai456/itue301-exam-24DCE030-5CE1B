# itue301-exam-24DCE030-5CE1B
# MediSlot – Clinic Appointment Booking System

A full-stack clinic appointment booking platform developed as part of the **ITUE301 – Advanced Web Development Frameworks** practical examination at CHARUSAT.

## 1. Project Overview

MediSlot is a web-based clinic appointment management system that allows patients to book appointments with doctors, track appointment status, and cancel bookings.

Doctors can manage their availability and update patient appointment statuses. The system also implements JWT authentication, role-based authorization, in-memory caching, and event-driven background processing.

### Key Features

- Patient registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control (Patient, Doctor, Admin).
- Doctor listing with consultation fees.
- Online appointment booking.
- Appointment cancellation.
- Appointment status management.
- Automatic appointment fee calculation.
- Duplicate appointment prevention.
- Lazy-loaded Doctor Panel.
- In-memory caching using node-cache.
- Background SMS reminder simulation using EventEmitter.
- Responsive React user interface.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| React Router | Client-side routing |
| Context API | Global authentication state |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| node-cache | In-memory caching |
| EventEmitter | Asynchronous event processing |
| Axios / Fetch | API communication |

## 3. Project Structure

```text
MediSlot/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env
│   └── package.json
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   │
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   │
│   ├── events/
│   │   └── appointmentEvents.js
│   │
│   ├── listeners/
│   │   └── reminderListener.js
│   │
│   ├── utils/
│   │   └── cache.js
│   │
│   ├── .env.example
│   ├── seed.js
│   ├── server.js
│   └── package.json
│
├── README.md
└── Report.pdf
```

## 4. Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas or MongoDB Community Server
- Visual Studio Code
- Git
- Postman or Thunder Client

### Step 1: Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd MediSlot
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Create `.env.example` with placeholder values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/medislot
JWT_SECRET=replace_with_your_secret
```

Start the backend:

```bash
npm start
```

Or:

```bash
node server.js
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 5. Database Design

MediSlot uses three MongoDB collections.

### User Collection

| Field | Description |
|---|---|
| name | Patient or user name |
| email | Unique email address |
| password | Hashed password |
| phone | 10-digit mobile number |
| role | patient / doctor / admin |

### Doctor Collection

| Field | Description |
|---|---|
| name | Doctor name |
| specialization | Medical specialization |
| consultationFee | Consultation fee |
| isAvailable | Availability status |

### Appointment Collection

| Field | Description |
|---|---|
| appointmentNo | Unique appointment number |
| patientId | Reference to User |
| doctorId | Reference to Doctor |
| date | Appointment date |
| timeSlot | Selected time |
| visitType | in-person / video |
| fee | Calculated appointment fee |
| status | Appointment status |

All three schemas use timestamps.

### Database Indexing

Compound indexes are created to improve appointment queries:

```javascript
{ doctorId: 1, date: 1, timeSlot: 1 }
```

```javascript
{ patientId: 1, date: -1 }
```

## 6. REST API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register patient |
| POST | /auth/login | User login |
| GET | /doctors | Get all doctors |
| PATCH | /doctors/:id | Update doctor availability |
| POST | /appointments | Book appointment |
| GET | /appointments/my | Get patient's appointments |
| PATCH | /appointments/:id/cancel | Cancel appointment |
| PATCH | /appointments/:id/status | Update appointment status |

### Authentication

Protected APIs require a JWT token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Middleware

1. **requestLogger:** Logs HTTP method, request path, response status, and response time.
2. **authGuard:** Verifies JWT authentication.
3. **authorize:** Checks user roles.
4. **validateAppointment:** Validates appointment input before database operations.
5. **Error Handler:** Handles server and database errors using structured JSON responses.

## 7. Appointment Business Logic

### Appointment Fee Calculation

The appointment fee is calculated on the server.

- In-person appointment = 100% of consultation fee.
- Video appointment = 80% of consultation fee.

Example:

| Doctor Fee | Visit Type | Final Fee |
|---|---|---|
| ₹500 | In-person | ₹500 |
| ₹500 | Video | ₹400 |
| ₹1000 | In-person | ₹1000 |
| ₹1000 | Video | ₹800 |

Formula:

```javascript
const fee = visitType === "video"
  ? Math.round(consultationFee * 0.8)
  : consultationFee;
```

### Allowed Time Slots

```text
09:00
09:30
10:00
10:30
11:00
11:30
12:00
12:30
```

### Appointment Status Flow

```text
Booked
   ↓
Checked-in
   ↓
In-consultation
   ↓
Completed
```

Appointments can only be cancelled while their status is `booked`.

### Duplicate Appointment Prevention

The system checks whether a doctor already has an active appointment for the selected date and time slot.

If the slot is already occupied, the API returns:

```json
{
  "success": false,
  "message": "This appointment slot is already booked"
}
```

HTTP Status: `409 Conflict`

## 8. React Frontend Architecture

The frontend consists of the following pages and reusable components:

| Component | Responsibility |
|---|---|
| LoginPage | User authentication |
| BookAppointmentPage | Appointment booking |
| MyAppointmentsPage | View appointments |
| DoctorPanel | Doctor dashboard |
| AppointmentCard | Display appointment details |
| NavBar | Navigation |
| ProtectedRoute | Route protection |
| AuthContext | Global authentication state |

### React Concepts Used

- useState for component state.
- useEffect for API requests.
- useContext for global authentication.
- React Router for navigation.
- React.lazy for lazy loading.
- Suspense for loading fallback.
- Props for reusable components.

### Lazy Loading

The Doctor Panel is loaded only when the doctor route is accessed.

```javascript
const DoctorPanel = React.lazy(
  () => import("./pages/DoctorPanel")
);
```

This reduces the initial JavaScript bundle size.

## 9. Performance Analysis – Lazy Loading

The following table compares the frontend build before and after implementing lazy loading (`React.lazy` + `Suspense` for `DoctorPanel`).

| Build | Main JS Bundle Size (`dist/assets/index-*.js`) | Separate Lazy Chunk |
|---|---:|---|
| Before Lazy Loading | 194.26 kB (gzip: 62.12 kB) | None |
| After Lazy Loading | 192.03 kB (gzip: 62.00 kB) | `DoctorPanel-C1rVZ88E.js` (3.80 kB, gzip: 1.48 kB) |

**Analysis:** Lazy loading separates `DoctorPanel` into an independent JavaScript chunk (`DoctorPanel-C1rVZ88E.js`). Patients visiting `/`, `/book`, or `/my-appointments` do not download doctor panel code on initial load; the chunk is fetched only when `/doctor` is opened.

## 10. In-Memory Caching Using node-cache

MediSlot implements in-memory caching to improve the performance of the doctor listing API (`GET /api/v1/doctors`).

Configuration:

- Cache package: `node-cache`
- Cache key: `doctors:all`
- TTL: 60 seconds
- Cache MISS: Data fetched from MongoDB (`X-Cache: MISS`).
- Cache HIT: Data returned from memory (`X-Cache: HIT`).

When a doctor updates availability via `PATCH /api/v1/doctors/:id`, `cache.del('doctors:all')` invalidates the key so the next `GET /api/v1/doctors` is a MISS and returns fresh data.

### Cache Performance Measurement

Measured end-to-end HTTP response times across 3 cache MISS requests and 3 cache HIT requests:

| Request | Response Time (ms) | Server Processing Time (ms) | Cache Status |
|---|---:|---:|---|
| Request 1 | 45.18 | 38.58 | MISS |
| Request 2 | 35.99 | 33.17 | MISS |
| Request 3 | 52.26 | 48.16 | MISS |
| Request 4 | 7.23 | 0.62 | HIT |
| Request 5 | 1.40 | 0.44 | HIT |
| Request 6 | 9.84 | 0.59 | HIT |

- **Average MISS response time:** `44.48 ms` (server processing average: `39.97 ms`)
- **Average HIT response time:** `6.16 ms` (server processing average: `0.55 ms`)

**Interpretation:** Serving `GET /api/v1/doctors` from `node-cache` eliminates the MongoDB Atlas round-trip and reduces response time by ~7.2× end-to-end (and ~72× on server processing), preventing database bottlenecks during the morning clinic rush.

## 11. Event-Driven Background Processing

MediSlot uses a custom Node.js `EventEmitter` (`events/appointmentEvents.js`) and listener (`listeners/reminderListener.js`) to simulate SMS reminders without delaying the `201 Created` booking response.

### Measured Console Output

```text
[REMINDER] start - 2026-12-08T08:26:22.862Z | Appointment: MS1796718382803487 | Doctor: Dr. Rohan Iyer | Slot: 10:00
[POST] /api/v1/appointments [201] [201.14 ms]
...
[REMINDER] done - 2026-12-08T08:26:24.867Z | SMS reminder sent for MS1796718382803487
```

**Analysis:** `requestLogger` logs `[POST] /api/v1/appointments [201] [201.14 ms]` immediately when the HTTP response is sent, ~2 seconds before `[REMINDER] done` completes asynchronously in the background.

## 12. Scaling Analysis

When running 3 backend instances behind a load balancer, in-process `node-cache` becomes inconsistent across instances (invalidating one instance leaves stale data on the other two), and in-process `EventEmitter` only fires inside the single instance that handled the request. Additionally, two concurrent booking requests on different instances can both pass the application-level `findOne` slot-clash check and double-book the same doctor and slot. To maintain stateless service design, replace `node-cache` with a shared Redis cache, replace the local `EventEmitter` with a distributed message queue/broker (e.g., RabbitMQ or Redis Streams/BullMQ), and enforce slot uniqueness atomically in MongoDB using a partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status != 'cancelled'`.

## 13. Richardson Maturity Model

The MediSlot REST API reaches **Level 2 (HTTP Verbs and Resources)** of the Richardson Maturity Model.
It models distinct domain resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) with standard HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), but does not embed HATEOAS hypermedia links (Level 3).

## 14. Testing & Seed Credentials

Seed sample doctors (including one unavailable doctor) and a doctor login account using:

```bash
cd backend
npm run seed
```

- **Seeded Doctor Account:** `doctor@medislot.com` / `Doctor@123` (role: `doctor`)
- **Seeded Admin Account:** `admin@medislot.com` / `Admin@123` (role: `admin`)
- **Patient Account:** Register via `POST /api/v1/auth/register` or the Login page UI (always created with role `patient`).

| Test Case | Expected Result |
|---|---|
| Register a new patient (even with `role: "doctor"` in body) | `201 Created`, role forced to `patient`, password omitted |
| Book a video appointment (₹500 doctor) | `201 Created`, server calculates fee ₹400, returns `appointmentNo` |
| Double-book same doctor, date and time slot | `409 Conflict` |
| Cancel another user's appointment | `403 Forbidden` |
| Invalid or missing Bearer JWT | `401 Unauthorized` |
| Advance status (`booked` → `checked-in` → `in-consultation` → `completed`) | `200 OK` forward-only; skipped/backward returns `400 Bad Request` |
| `GET /api/v1/doctors` first vs second request | First returns `X-Cache: MISS`, subsequent within 60s return `X-Cache: HIT` |
<img width="1901" height="907" alt="image" src="https://github.com/user-attachments/assets/4b0650f3-8edd-4798-a450-b11cd11d3e55" />
