import type  {RequestHandler} from "express"
import { authService } from "./auth.service";


const signUp: RequestHandler = async (req, res, next) => {
    try{
      const {name, email, password, role} = (req.body);

        if (
          typeof name !== "string" ||
          !name.trim() ||
          typeof email !== "string" ||
          !email.trim() ||
          typeof password !== "string" ||
          !password
        ) {
          res.status(400).json({
            success: false,
            message: "All fields are required",
          });
        }

        if (!["attendee", "organizer"].includes(role)) {
          res.status(400).json({
            success: false,
            message: "Invalid role",
          });
          return;
        }

        const result = await authService.signupUserInDB(req.body);

        res.status(201).json({
            success: true,
            message: "User Registerd Successfully",
            data: result,
        });
    }
    catch(err: unknown){
        const error = err as {message?: string; name?: string};

        if(error.name === "EMAIL_EXISTES"){
        res.status(409).json({
            success: false,
            message: "Email already registered",
        });
        return;
        }

        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
}

const login: RequestHandler = async (req, res, next) => {
    try{
        const { email, password } = req.body;

        if (
          typeof email !== "string" ||
          !email.trim() ||
          typeof password !== "string" ||
          !password
        ) {
          res.status(400).json({
            success: false,
            message: "Email and password are required",
          });
          return;
        }


        const {token, user} = await authService.loginUserInDB(email, password);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {token, user},
        });
    }
    catch(err: unknown){
        if(err instanceof Error && err.message === "Invalid email or password"){
        res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
        return;
    }
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
}

export const authController = { signUp, login };