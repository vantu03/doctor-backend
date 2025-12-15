import express from "express";
import cors from 'cors';
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { CODES, sendError, sendSuccess } from "../../types/response.ts";
import pool from "../../database.ts";
import config from "../../config.ts";
import { normalizePhoneVN } from "../../utils/format.ts";

const adminAuth = express.Router();
adminAuth.use(cors());

adminAuth.post("/login", async (req, res) => {
    const { phoneNumber, password } = req.body;

    if (!phoneNumber || !password) {
        return sendError({ res, code: CODES.MISSING_FIELD });
    }

    try {
        const [rows]: any = await pool.query(
            `SELECT id, password_hash, role 
             FROM users 
             WHERE phone_number = ?
             LIMIT 1`,
            [normalizePhoneVN(phoneNumber)]
        );

        if (rows.length === 0) {
            return sendError({ res, code: CODES.USER_NOT_FOUND});
        }

        const user = rows[0];
        
        if (!["admin", "doctor", "staff"].includes(user.role)) {
            return sendError({ res, code: CODES.FORBIDDEN });
        }

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return sendError({ res, code: CODES.USER_NOT_FOUND});
        }

        const authToken = crypto.randomBytes(64).toString("hex");

        const ip = req.ip || "";
        const agent = req.headers["user-agent"] || "";

        await pool.query(
            `INSERT INTO user_sessions 
             (user_id, auth_token, ip_address, user_agent, expires_at)
             VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))`,
            [user.id, authToken, ip, agent, config.AUTH_TOKEN_EXPIRES]
        );

        return sendSuccess({ res, data: { token: authToken } });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


export default adminAuth;
