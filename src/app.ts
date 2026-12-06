import express from "express";
import type {Request, Response} from "express";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";
import globalErrorHandler from "./middleware/error.middleware";

const app = express();
app.use(express.json());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/events', eventRouter);
app.use('/api/v1/bookings', bookingRouter);

app.get('/api/v1', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is a EventHive Server",
    author: "EventHive",
  })
});

app.use(globalErrorHandler);

export default app;