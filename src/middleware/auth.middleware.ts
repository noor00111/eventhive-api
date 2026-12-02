import {type RequestHandler, type Request, type Response, type NextFunction} from "express"
import { jwtHelpers } from "../utils/jwt";
import type { JwtPayload } from "jsonwebtoken";

const verifyToken: RequestHandler = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access Denied. No token found!",
    });
  }  

  try {
    const decoded = jwtHelpers.verifyToken(token);
    // console.log({ decoded });
    req.user = decoded as JwtPayload;
    next();
  } catch {
    return res.status(403).json({
      success: false,
      message: "Access Denied. Invalid token",
    });
  }
};

const authorizedRoles = (...roles : string[]) =>{
    return(req: Request, res: Response, next: NextFunction) =>{

        if(!req.user || !roles.includes(req.user.role)){
            const error = new Error("Sorry! You are not authorized to access!");
            error.statusCode =  403;
            throw error;
        }
        next();
    }
}

export const authMiddleware = {
    verifyToken,
    authorizedRoles,
}

