import dotenv from "dotenv";
dotenv.config();

export default {
    PORT: process.env.PORT || 3000,
    SECRET_KEY: process.env.SECRET_KEY || "văn tú",
    DB_HOST: process.env.DB_HOST,
    DB_USER: process.env.DB_USER,
    DB_PASS: process.env.DB_PASS,
    DB_NAME: process.env.DB_NAME,
    ZALO_APP_ID: process.env.ZALO_APP_ID || "",
    ZALO_APP_SECRET: process.env.ZALO_APP_SECRET || "",
    AUTH_TOKEN_EXPIRES: process.env.AUTH_TOKEN_EXPIRES || 30,
};
