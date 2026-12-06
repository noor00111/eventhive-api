import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import config from "../config/env";

const generateToken = (payload: JwtPayload) =>{
    const options: SignOptions = {
      expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
    };
    return jwt.sign(payload, config.jwt_secret as string, options);
}

const verifyToken = (token: string) =>{
    return jwt.verify(token, config.jwt_secret as string);
}

export const jwtHelpers = {
    generateToken,
    verifyToken,
}