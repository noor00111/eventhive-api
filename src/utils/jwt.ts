import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";

const generateToken = (payload: JwtPayload) =>{
    return jwt.sign(payload,  config.jwt_token as string,{
        expiresIn:  "8d",
    });
}

const verifyToken = (token: string) =>{
    return jwt.verify(token, config.jwt_token as string);
}

export const jwtHelpers = {
    generateToken,
    verifyToken,
}