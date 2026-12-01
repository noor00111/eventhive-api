import dotenv from "dotenv";
import path from "path";

dotenv.config({
    path: path.join(process.cwd(), ".env"),
});

const config = {
    port: process.env.PORT,
    url: process.env.DB_URL as string,
    jwt_token: process.env.JWT_TOKEN as string,
}

export default config;