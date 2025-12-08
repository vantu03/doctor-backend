import express from "express";
import { getZaloUserInfo, getZaloPhoneNumber } from "../utils/zalo.ts";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";
import crypto from "crypto";
import config from "../config.ts";
import { requireUserId } from "../requires.ts";

const auth = express.Router();
auth.use(cors());

auth.post("/login", async (req, res) => {
    const { accessToken, accessPhoneToken, accessAvatarURL } = req.body;

    const data = await getZaloUserInfo(accessToken);

    if (!data || data.error !== 0) {
        return sendError({res, code: CODES.ZALO_API_ERROR});
    }

    const zaloId = data.id;
    const name = data.name;

    let userId;
    try {
        const [rows]: any = await pool.query(
            "SELECT id FROM users WHERE zalo_id = ? LIMIT 1",
            [zaloId]
        );

        if (rows.length === 0) {
            const phoneNumber = await getZaloPhoneNumber(accessToken, accessPhoneToken);
            const result: any = await pool.query(
                `INSERT INTO users (name, phone_number, avatar_url, zalo_id)
                VALUES (?, ?, ?, ?)`,
                [name, phoneNumber, accessAvatarURL, zaloId]
            );
            userId = result[0].insertId;
        } else {
            userId = rows[0].id;
        }

    } catch (err) {
        return sendError({ res, code: CODES.DB_ERROR });
    }

    const authToken = crypto.randomBytes(64).toString("hex");

    const ip = req.ip || "";
    const agent = req.headers["user-agent"] || "";

    await pool.query(`
        INSERT INTO user_session 
        (user_id, auth_token, ip_address, user_agent, expires_at)
        VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))
    `, [userId, authToken, ip, agent, config.AUTH_TOKEN_EXPIRES]);

    return sendSuccess({res, data: authToken});
});

auth.get("/profile", requireUserId, async (req: any, res) => {
    const userId = req.userId;

    const [rows]: any = await pool.query(
        "SELECT * FROM users WHERE id = ? LIMIT 1",
        [userId]
    );

    return sendSuccess({ res, data: { id: rows[0].id, zalo_id: rows[0].zalo_id ,name: rows[0].name, avatar_url: rows[0].avatar_url} });
});

export default auth;
