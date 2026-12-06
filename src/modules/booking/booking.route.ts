import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import {bookingController} from "../booking/booking.controller"

const bookingRouter = Router();

bookingRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("attendee","organizer"), bookingController.createBooking);
bookingRouter.get("/", authMiddleware.verifyToken, bookingController.getAllBookings);
bookingRouter.patch("/:id/cancel", authMiddleware.verifyToken, authMiddleware.authorizedRoles("attendee","organizer"), bookingController.cancelBooking);


export default bookingRouter;