import express from "express";
import type {Request, Response} from "express";
import { pool } from './config/db';

const app = express();
app.use(express.json());


app.get('/api/v1', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is a EventHive Server",
    author: "EventHive",
  })
});


export default app;