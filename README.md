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
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   │
│   ├── events/
│   │   └── appointmentEvents.js
│   │
│   ├── listeners/
│   │   └── reminderListener.js
│   │
│   ├── .env
│   ├── .env.example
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

The following table compares the frontend build before and after implementing lazy loading.

| Build | Main JS Bundle Size |
|---|---|
| Before Lazy Loading | [Enter measured size] |
| After Lazy Loading | [Enter measured size] |

**Analysis:** Lazy loading separates the Doctor Panel into an additional JavaScript chunk. This reduces the initial JavaScript bundle downloaded when the application starts.

## 10. In-Memory Caching Using node-cache

MediSlot implements in-memory caching to improve the performance of the doctor listing API.

Configuration:

- Cache package: node-cache
- Cache key: `doctors:all`
- TTL: 60 seconds
- Cache MISS: Data fetched from MongoDB.
- Cache HIT: Data returned from memory.

### Cache Response Headers

```http
X-Cache: MISS
```

```http
X-Cache: HIT
```

When doctor availability changes, the cache is invalidated so the next request retrieves fresh data.

### Cache Performance Measurement

Record response times from Postman.

| Request | Response Time (ms) | Cache Status |
|---|---:|---|
| Request 1 | [Enter] | MISS |
| Request 2 | [Enter] | MISS |
| Request 3 | [Enter] | MISS |
| Request 4 | [Enter] | HIT |
| Request 5 | [Enter] | HIT |
| Request 6 | [Enter] | HIT |

Average MISS response time:

```text
(MISS1 + MISS2 + MISS3) / 3
```

Average HIT response time:

```text
(HIT1 + HIT2 + HIT3) / 3
```

**Analysis:** Cache HIT requests can reduce database access and improve response time compared with cache MISS requests. Actual performance depends on database and server conditions.

## 11. Event-Driven Background Processing

MediSlot uses Node.js EventEmitter to perform background tasks without delaying the appointment booking response.

### Event Workflow

1. Patient books an appointment.
2. Appointment is saved in MongoDB.
3. Server emits `appointment-booked`.
4. Event listener receives the event.
5. SMS reminder simulation starts.
6. After two seconds, reminder processing completes.

### Event Name

```text
appointment-booked
```

### Expected Console Output

```text
[POST] /api/v1/appointments [201] [TIME ms]

[REMINDER] start - TIMESTAMP

[REMINDER] done - TIMESTAMP
```

**Analysis:** EventEmitter allows the server to start background reminder processing without waiting for the reminder simulation to finish before returning the appointment booking response.

## 12. Scaling Analysis

When MediSlot runs three backend instances behind a load balancer, some problems can occur.

1. **node-cache:** Each server instance has its own memory cache. Cache values can become inconsistent. Replace it with shared Redis caching.
2. **EventEmitter:** Events are local to one server process. Use a shared message broker such as RabbitMQ or Redis Streams for distributed event processing.
3. **Appointment Clash:** Two instances may simultaneously check the same slot and both attempt to book it. Use an atomic database-level reservation strategy, such as a unique active-slot key or transactional reservation mechanism.
4. **Stateless Architecture:** Keep authentication in JWT tokens and shared persistent state in common services rather than relying on individual server memory.

## 13. Richardson Maturity Model

The MediSlot REST API targets **Level 2 – HTTP Verbs and Resources** of the Richardson Maturity Model.

The API uses resource-based URLs and HTTP methods such as GET, POST, and PATCH, along with meaningful HTTP status codes. It does not implement hypermedia-driven navigation (HATEOAS), so it does not reach Level 3.

## 14. Testing

The APIs can be tested using Postman or Thunder Client.

Important test cases:

| Test Case | Expected Result |
|---|---|
| Register a