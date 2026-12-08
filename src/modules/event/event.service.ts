import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

const eventCreatedInDB = async (payload : IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price,} = payload;
  const result = await pool.query(
    `
    INSERT INTO events (title, description, category, date, location, 
    total_seats, available_seats, price, organizer_id) 
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8) RETURNING *
  `,
    [title, description, category, date, location, total_seats, price, organizerId],
  );
  return result;
};

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      ` SELECT * FROM events
    WHERE title ILIKE $1 OR description ILIKE $1
    ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result;
  }
  return pool.query(`SELECT * FROM events ORDER BY created_at DESC`);
};

const getEventByIdFromDB = async (id: number) => {
  const result = await pool.query(
    ` 
    SELECT e.*, json_build_object('id', u.id, 
    'name', u.name, 'email', u.email) AS organizer 
    FROM events e JOIN users u ON u.id = e.organizer_id WHERE e.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
};

const updateEventFromDB = async (id: number, userId: number, payload: Partial<IEvent>) => {
  const { title, description, category, date, location, total_seats, price, } = payload;
  
  const eventResult  =  await pool.query(`SELECT organizer_id FROM events WHERE id=$1`,[id]);
  if(eventResult.rowCount === 0){
    throw new Error("Event not found");
  }

  if(eventResult.rows[0].organizer_id !== userId){
    throw new Error("Forbidden");
  }
  
  const soldResult = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings 
    WHERE event_id=$1 AND status ='confirmed'`,
    [id],
  );

  const soldTickets: number = soldResult.rows[0].sold;
  if (total_seats !== undefined && total_seats - soldTickets < 0) {
    throw new Error(`total_seats cannot be lower than tickets already sold (${soldTickets})`,);
  }

  const result = await pool.query(
    `
    UPDATE events SET 
    title=COALESCE($1, title), 
    description=COALESCE($2, description), 
    category=COALESCE($3, category), 
    date=COALESCE($4, date), 
    location=COALESCE($5, location), 
    total_seats=COALESCE($6, total_seats), 
    available_seats = CASE
      WHEN $6::int IS NOT NULL THEN $6::int - $7::int
      ELSE available_seats
      END, 
    price=COALESCE($8, price), 
    updated_at=NOW()
    WHERE id=$9 RETURNING *
  `,
    [title ?? null, 
      description ?? null, 
      category ?? null,
      date ?? null, 
      location ?? null, 
      total_seats ?? null, 
      soldTickets ?? null, 
      price ?? null, id]
  );
  return result;
};

const deleteEventFromDB = async (id: number, userId: number) => {
  const eventResult = await pool.query(
    ` SELECT organizer_id FROM events WHERE id=$1`,
    [id],
  );
  if (eventResult.rowCount === 0) {
    throw new Error("Event not found");
  }
  if (eventResult.rows[0].organizer_id !== userId) {
    throw new Error("Forbidden");
  }

  const confirmedResult = await pool.query(
    ` SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [id],
  );
  
  if (confirmedResult.rowCount! > 0) {
    throw new Error("Cannot delete an event that has confirmed bookings!");
  }
  await pool.query(` DELETE FROM events WHERE id=$1`, [id]);
};

export const eventService = {
  eventCreatedInDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
  updateEventFromDB,
  deleteEventFromDB
};

