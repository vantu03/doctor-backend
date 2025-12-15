import express from "express";
import { getZaloUserInfo, getZaloPhoneNumber } from "../utils/zalo.ts";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/response.ts";
import pool from "../database.ts";
import crypto from "crypto";
import config from "../config.ts";
import { requireAuth } from "../requires.ts";

const auth = express.Router();
auth.use(cors());

auth.post("/", async (req, res) => {
    const { accessToken, accessPhoneToken, accessAvatarURL } = req.body;

    const data = await getZaloUserInfo(accessToken);

    if (!data || data.error !== 0) {
        return sendError({res, code: CODES.ZALO_API_ERROR});
    }

    const zaloId = data.id;
    const name = data.name;
    const phoneNumber = await getZaloPhoneNumber(accessToken, accessPhoneToken);

    let userId;
    try {
        const [rows]: any = await pool.query(
            "SELECT id FROM users WHERE zalo_id = ? OR phone_number = ? LIMIT 1",
            [zaloId, phoneNumber]
        );


        if (rows.length === 0) {
            const result: any = await pool.query(
                `INSERT INTO users (name, phone_number, avatar_url, zalo_id)
                VALUES (?, ?, ?, ?)`,
                [name, phoneNumber, accessAvatarURL, zaloId]
            );
            userId = result[0].insertId;
        } else {
            const result = await pool.query(
                "UPDATE users SET zalo_id = ? WHERE phone_number = ?",
                [zaloId, phoneNumber]
            );
            userId = rows[0].id;
        }

    } catch (err) {
        console.log(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }

    const authToken = crypto.randomBytes(64).toString("hex");

    const ip = req.ip || "";
    const agent = req.headers["user-agent"] || "";

    await pool.query(`
        INSERT INTO user_sessions 
        (user_id, auth_token, ip_address, user_agent, expires_at)
        VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))
    `, [userId, authToken, ip, agent, config.AUTH_TOKEN_EXPIRES]);

    return sendSuccess({res, data: authToken});
});

auth.get("/profile", requireAuth, async (req: any, res) => {
    const userId = req.userId;

    const [rows]: any = await pool.query(
        "SELECT * FROM users WHERE id = ? LIMIT 1",
        [userId]
    );

    return sendSuccess({
        res,
        data:
        {
            id: rows[0].id,
            zalo_id: rows[0].zalo_id,
            name: rows[0].name,
            avatar_url: rows[0].avatar_url,
            phone_number: rows[0].phone_number,
            role: rows[0].role,
        }
    });
});


auth.get("/addu", async (req, res) => {
    const count = Number(req.query.count ?? 30000);

    try {
        // 1️⃣ Lấy phone_number lớn nhất hiện có
        const [rows]: any = await pool.query(`
            SELECT MAX(phone_number) AS maxPhone FROM users
            WHERE phone_number LIKE '08%'
        `);

        let start = 1;
        if (rows[0]?.maxPhone) {
            start = Number(rows[0].maxPhone.slice(2)) + 1;
        }

        const values: any[] = [];
        const placeholders: string[] = [];

        for (let i = 0; i < count; i++) {
            const n = start + i;

            placeholders.push("(?, ?, ?, ?, ?, NOW(), NOW())");
            values.push(
                `Test User ${n}`,
                `08${String(n).padStart(8, "0")}`,
                null,
                `test_zalo_${n}`,
                "customer"
            );
        }

        await pool.query(
            `
            INSERT INTO users
            (name, phone_number, avatar_url, zalo_id, role, created_at, updated_at)
            VALUES ${placeholders.join(",")}
            `,
            values
        );

        return sendSuccess({
            res,
            data: {
                inserted: count,
                from: start,
                to: start + count - 1,
            },
        });
    } catch (err: any) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

auth.get("/addb", async (req, res) => {
    const COUNT = Number(req.query.count ?? 30000);

    // các slot CHẮC CHẮN có trong bảng mày (dựa trên data mày gửi)
    const SLOTS = [
        { schedule_id: 1, hour: 9, minute: 30 },
        { schedule_id: 1, hour: 10, minute: 0 },
        { schedule_id: 1, hour: 11, minute: 30 },
        { schedule_id: 3, hour: 9, minute: 0 },
        { schedule_id: 3, hour: 10, minute: 0 },
        { schedule_id: 3, hour: 14, minute: 0 },
        { schedule_id: 3, hour: 17, minute: 30 },
        { schedule_id: 6, hour: 8, minute: 0 },
    ];

    try {
        const placeholders: string[] = [];
        const values: any[] = [];

        for (let i = 0; i < COUNT; i++) {
            const slot = SLOTS[i % SLOTS.length];

            placeholders.push("(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

            values.push(
                5, // user_id (Văn Tú – tồn tại)
                "Văn Tú", // patient_name
                i % 2 === 0 ? 1 : 2, // department_id
                1, // doctor_id
                JSON.stringify(["Mờ mắt", "Đau mắt", "Chói sáng", "Khô mắt"]), // symptoms
                JSON.stringify([]), // images
                `Test booking ${i + 1}`, // description
                slot.schedule_id, // schedule_id
                "2025-12-07", // work_date
                slot.hour, // work_hour
                slot.minute, // work_minute
                "pending", // status
                new Date(), // created_at
                new Date()  // updated_at
            );
        }

        await pool.query(
            `
            INSERT INTO bookings
            (
                user_id,
                patient_name,
                department_id,
                doctor_id,
                symptoms,
                images,
                description,
                schedule_id,
                work_date,
                work_hour,
                work_minute,
                status,
                created_at,
                updated_at
            )
            VALUES ${placeholders.join(",")}
            `,
            values
        );

        res.json({
            success: true,
            inserted: COUNT
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});


export default auth;
