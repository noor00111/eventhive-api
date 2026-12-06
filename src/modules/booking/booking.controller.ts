import type { Request, Response } from "express";
import { bookingService } from './booking.service';

const createBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const {event_id, tickets_booked} = req.body ?? {};
    const errors: {
      field: string,
      message: string
    }[] = [];

    if(!Number.isInteger(event_id) || event_id <= 0 || event_id > 2147483647){
      errors.push({
        field: "event_id",
        message: "Must be a positive integer"
      })
    }

      if(!Number.isInteger(tickets_booked) || event_id < 1 || event_id > 2147483647){
      errors.push({
        field: "tickets_booked",
        message: "Must be at least 1"
      })
    }

    if(errors.length > 0){
      return res.status(400).json({
        success : false,
        message : "Validation Error",
        errors
      });
    }


    const result = await bookingService.bookingCreatedInDB({ event_id, tickets_booked }, req.user?.id,);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    let status = 500;

    if(err.message === "Event not found"){
      status = 404;
    }
     else if(err.message === "Forbidden! Organizers cannot book their own events"){
      status = 403;
    }
    else if(err.message === "Event date has already passed" || "Insufficient available seats for this event"){
      status = 400;
    }
    return res.status(status).json({
      success: false,
      message: err?.message,
    });
  }
};


const getAllBookings = async (req: Request, res: Response) => {
  try {
     if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await bookingService.getAllBookingsFromDB(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err?.message,
      error: err,
    });
  }
}; 


const cancelBooking = async (req: Request, res: Response) => {
  try {
      if(!req.user){
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        })
      }

    const id = Number(req.params.id);

      if(!Number.isInteger(id) || id <= 0 || id > 2147483647){
      return res.status(400).json({
        success: false,
        message: "Invalid booking id"
      })
    }

    const result = await bookingService.cancelBookingFromDB(id, req.user.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    let status = 500;

    if(err.message === "Booking not found"){
      status = 404;
    }
     else if(err.message === "Forbidden"){
      status = 403;
    }
    else if(err.message.startsWith("Booking is already cancelled")){
      status = 409;
    }
    else if(err.message.startsWith("Booking cannot be cancelled after the event has started")){
      status = 400;
    }
    return res.status(status).json({
      success: false,
      message: err?.message,
    });
  }
};


export const bookingController = {
  createBooking,
  getAllBookings,
  cancelBooking,
};