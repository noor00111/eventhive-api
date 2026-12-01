import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwt";
import { storePass } from "../../utils/storePass";
import type { IUser } from "./auth.interface";

const signupUserInDB = async (payload : IUser) => {
  const { name, email, password } = payload;
  const role = payload.role || "attendee";

  const passHash = storePass.passHash(password);
  // console.log(passHash);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) 
    VALUES ($1, $2, $3, $4) RETURNING *
  `,
    [name, email, passHash, role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

const loginUserInDB = async (email: string, password: string) => {
  const userExists =  await pool.query<IUser>(
    `
    SELECT * FROM users WHERE email = $1
  `,
    [email],
  );
  // console.log( userExists.rows[0]);

 const user = userExists.rows[0];
 if(!user || !storePass.compareHash(password, user.password)){
    const error = new Error("Invalid email or password");
    throw error;
 }

 const token = jwtHelpers.generateToken({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
 })
 
 return {
  token, 
  user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
 }};
};

export const authService = {
    signupUserInDB,
    loginUserInDB,
}