# Project Overview: EventHive

EventHive is a REST API for event management and ticket booking. Organizers create and manage events. Attendee(and organizers, for other people's events) browse events and book for cancel tickets. Seat counts stay consistent through postgresql transactiooons and row-level locking.

### Live deployment URL: 
https://event-hive-livid-five.vercel.app/api/v1

### Interview Video:
[Watch the video-1](https://drive.google.com/file/d/133uiMCmda0qleZ-fMQaSGcDT05YUXLZu/view?usp=sharing)
[Watch the video-2](https://drive.google.com/file/d/1iInCB6gDWH3wnGiqYYZcXtaELGILjw6q/view?usp=sharing)


## Features:
* **Authentication**: Sign up and login with JWT. Passwords are hashed with bcryot.
* **Role-based access:** Two roles, **organizer** and **attendee**.
* **Event management:** Organizers can create, update and delete their own events.
* **Public event browsing:** Anyone can list events, searcg by title or description,and view a single event with its organizer's details.
* **Ticket booking:** Booking runs in a transaction with SELECT ... FOR UPDATE, so two people can't overbook the same seats.
* **Booking cancellation:** Cancelling returns the seats to the event.
* **Data integrity:** Database CHECK constraints on seats, price, role and booking status.


## Tech Stack
* Node.js
* Typescript
* Express.js (v5)
* PostgresSQL (pg)
* JSON Web Token
* bcrypt
* dotenv
* tsx (development server)
* tsup (build)
* Vercel


## Setup Instructions:

## Prerequisites
* Node.js 18 or newer
* npm
* A PostgreSQL database, local or hosted (for example Neon, supabase or railway) 

### 1. Clone the repository

```bash
git clone 'https://github.com/noor00111/eventhive-api'
cd eventhive-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory. See [`.env.example`] (./.env.example) for the required variables.

```bash
cp .env.example .env
```

### 4. Run the development server

```bash
npm run dev
```
The database tables are created automatically when the server starts.

### 5. Build and run for production

```bash
npm run build
npm start
```

## Complete Api endpoint:
Base URL: /api/v1

### Endpoint Summary:

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Health check |
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and get a JWT |
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Get all events (with optional search) |
| GET | `/events/:id` | Public | Get a single event |
| PATCH | `/events/:id` | Organizer (owner) | Update an event |
| DELETE | `/events/:id` | Organizer (owner) | Delete an event |
| POST | `/bookings` | Attendee / Organizer | Book tickets |
| GET | `/bookings` | Authenticated | Get my bookings |
| PATCH | `/bookings/:id/cancel` | Attendee / Organizer (owner) | Cancel a booking |

## Business Rules
1. Only **organizers** can create, update, or delete events, and only events they own.
2. Organizers **can not book their own events**.
3. Tickets can't be booked for an event whose date has **passed**.
4. You can't book more tickets than *available_seats*
5. Booking and cancelling run inside **database transactions** with row  locks (FOR UPDATE), so seat counts stay correct when many people book at once.
6. A booking can't be cancelled **after the event has started**, or if it's **already cancelled**.
7. *total_seats* can't be set lower than the number of **confirmed tickets already sold**.
8. An event with **confirmed booking** can't be deleted.