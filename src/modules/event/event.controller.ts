import type { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
  try {
    const organizerId = req.user?.id;
    const result = await eventService.eventCreatedInDB(req.body, organizerId);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err?.message,
      error: err,
    });
  }
};


const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search === "string" ? req.query.search.trim() : undefined;
    const result = await eventService.getAllEventsFromDB(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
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


const getEventById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 214748343) {
      return res.status(400).json({
        success: false,
        message: "Invalid event id",
      });
    }
    const result = await eventService.getEventByIdFromDB(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err?.message,
      error: err,
    });
  }
};


const updateEvent = async (req: Request, res: Response) => {
  try {
      if(!req.user){
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        })
      }

          const id = Number(req.params.id);
          if (!Number.isInteger(id) || id <= 0 || id > 214748343) {
            return res.status(400).json({
              success: false,
              message: "Invalid event id",
            });
          }

    const { title, description, category, date, location, total_seats, price, } = req.body;
    const payload = { title, description, category, date, location, total_seats, price };
    
    if (Object.values(payload).every((v) => v === undefined)) {
      return res.status(400).json({
        success: false,
        message: "Atleast one field is reqquired",
      });
    }

    for(const [key, value] of Object.entries({title, category, location})){
      if(value !== undefined && (typeof value !== "string" || !value.trim())){
         return res.status(400).json({
        success: false,
        message: `${key} must be a non-empty string`,
      });
      }
    }

    if(date !== undefined && isNaN(Date.parse(date))){
      return res.status(400).json({
        success: false,
        message: "date must be a valid date",
      });
    }

    if(total_seats !== undefined && (!Number.isInteger(total_seats) || total_seats <= 0)){
      return res.status(400).json({
        success: false,
        message: "total_seats must be a positive integer",
      });
    }

       if(price !== undefined && (typeof price !== "number" || price <= 0)){
      return res.status(400).json({
        success: false,
        message: "price must be a positive number >= 0",
      });
    }

    const result = await eventService.updateEventFromDB(id, req.user.id, payload);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0],
    });
  } catch (err: any) {
    let status = 500;

    if(err.message === "Event not found"){
      status = 404;
    }
     else if(err.message === "Forbidden"){
      status = 403;
    }
    else if(err.message.startsWith("total_seats cannot")){
      status = 400;
    }
    return res.status(status).json({
      success: false,
      message: err?.message,
    });
  }
};


const deleteEvent = async (req: Request, res: Response) => {
  try {
    if(!req.user){
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        })
      }

          const id = Number(req.params.id);
          if (!Number.isInteger(id) || id <= 0 || id > 214748343) {
            return res.status(400).json({
              success: false,
              message: "Invalid event id",
            });
          }
    await eventService.deleteEventFromDB(id, req.user.id);
    
    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (err: any) {
    let status = 500;

    if(err.message === "Event not found"){
      status = 404;
    }
     else if(err.message === "Forbidden"){
      status = 403;
    }
    else if(err.message.startsWith("total_seats cannot")){
      status = 400;
    }
    return res.status(status).json({
      success: false,
      message: err?.message,
    });
  }
};


export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};