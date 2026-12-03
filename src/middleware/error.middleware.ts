import type { Response, Request, NextFunction } from "express";

 const globalErrorHandler  = (err: any, req: Request, res: Response, next: NextFunction) => {
    
    let statusCode = err.statusCode ?? 500;
    let message = err.message || "Internal Server Error";
    let errorDetails = err;

    if(err.code === "23505"){
        message = "change your ISBN number";
    }

    res.status(statusCode).send({
        message,
        error: errorDetails,
    });
 };

 export default globalErrorHandler;