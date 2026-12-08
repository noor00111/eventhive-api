# Project Overview: EventHive

EventHive is a REST API for event management and ticket booking. Organizers create and manage events. Attendee(and organizers, for other people's events) browse events and book for cancel tickets. Seat counts stay consistent through postgresql transactiooons and row-level locking.

### Live deployment URL: 
https://event-hive-livid-five.vercel.app/api/v1

### Interview Video:
[Watch the video]()

## Features:
* **Authentication**: Sign up and login with JWT. Passwords are hashed with bcryot.
* **Role-based access:** Two roles, **organizer** and **attendee**.
* **Event management:** Organizers can create, update and delete their own events.
* **Public event browsing:** Anyone can list events, searcg by title or description,and view a single event with its organizer's details.
* **Ticket booking:** Booking runs in a transaction with SELECT ... FOR UPDATE, so two people can't overbook the same seats.
* **Booking cancellation:** Cancelling returns the seats to the event.
* **Data integrity:** Database CHECK constraints on seats, price, role and booking status.


