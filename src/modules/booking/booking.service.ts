import { pool } from "../../config/db";
import type { ICreateBooking } from "./booking.interface";

const bookingCreatedInDB = async (payload: ICreateBooking, attendeeId: number) => {
  const { event_id, tickets_booked } = payload;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventRes = await client.query(
      `
    SELECT id, organizer_id, available_seats, (date <= NOW()) AS has_passed FROM
    events WHERE id = $1 FOR UPDATE
  `,
      [event_id],
    );

    if (eventRes.rowCount === 0) {
      throw new Error("Event not found");
    }

    if (eventRes.rows[0].organizer_id === attendeeId) {
      throw new Error("Forbidden! Organizers cannot book their own events");
    }

    if (eventRes.rows[0].has_passed) {
      throw new Error("Event date has already passed");
    }

    if (eventRes.rows[0].available_seats < tickets_booked) {
      throw new Error("Insufficient available seats for this event");
    }

    const result = await client.query(
      `
    INSERT INTO bookings (event_id, attendee_id, tickets_booked, 
    total_price, status)
    SELECT e.id, $2::int, $3::int, e.price * $3::int, 'confirmed'
    FROM events e WHERE e.id = $1
    RETURNING *
  `,
      [event_id, attendeeId, tickets_booked],
    );

    await client.query(
      `
    UPDATE events 
    SET available_seats = available_seats - $1, updated_at = NOW()
    WHERE id = $2`,
      [tickets_booked, event_id],
    );

    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const getAllBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    ` SELECT 
    b.id, json_build_object(
    'id', e.id,
    'title', e.title,
    'date', e.date,
    'location', e.location) AS event,
    b.tickets_booked, b.total_price, b.status, b.created_at FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC`,
    [userId],
  );

  return result;
};

const cancelBookingFromDB = async (id: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingRes = await client.query(
      `SELECT * FROM bookings WHERE id=$1 FOR UPDATE`,
      [id],
    );

    if (bookingRes.rowCount === 0) {
      throw new Error("Booking not found");
    }

    if (bookingRes.rows[0].attendee_id !== userId) {
      throw new Error("Forbidden");
    }

    if (bookingRes.rows[0].status === "cancelled") {
      throw new Error("Booking is already cancelled");
    }

    const eventgRes = await client.query(
      `SELECT (date <= NOW()) AS has_passed FROM events WHERE id = $1 FOR UPDATE`,
      [bookingRes.rows[0].event_id],
    );

    if (eventgRes.rows[0]?.has_passed) {
      throw new Error("Booking cannot be cancelled after the event has started");
    }

    const updatedBooking = await client.query(
      `
      UPDATE bookings SET status = 'cancelled', updated_at = NOW() 
      WHERE id= $1 RETURNING *`,
      [id],
    );

    await client.query(
      `UPDATE events 
      SET available_seats = available_seats + $1, updated_at = NOW()
      WHERE id = $2`,
      [bookingRes.rows[0].tickets_booked, bookingRes.rows[0].event_id],
    );

    await client.query("COMMIT");
    return updatedBooking;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};


export const bookingService = {
  bookingCreatedInDB,
  getAllBookingsFromDB,
  cancelBookingFromDB,
};
