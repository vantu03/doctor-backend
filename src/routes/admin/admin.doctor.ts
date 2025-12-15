import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../../types/response.ts";
import pool from "../../database.ts";
import { requireAuth, requireRole } from "../../requires.ts";
import { normalizePhoneVN } from "../../utils/format.ts";

const adminDoctors = express.Router();
adminDoctors.use(cors());

adminDoctors.get("/", requireAuth, requireRole(['admin', 'doctor']), async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT  * FROM doctors ORDER BY id DESC`
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

adminDoctors.put("/:id", requireAuth, requireRole(['admin']), async (req, res) => {
    const { id } = req.params;

    const {
        name,
        title,
        specialization,
        yearsExperience,
        shortDescription,
        phoneNumber,
        email,
        avatarUrl
    } = req.body;

    if (!name || !phoneNumber || !avatarUrl) {
        return sendError({
            res,
            code: CODES.MISSING_FIELD
        });
    }

    try {
        const [result]: any = await pool.query(
            `UPDATE doctors 
             SET 
                name = ?, 
                title = ?, 
                specialization = ?, 
                years_experience = ?, 
                short_description = ?, 
                phone_number = ?, 
                email = ?, 
                avatar_url = ?
             WHERE id = ?`,
            [
                name,
                title,
                specialization,
                yearsExperience,
                shortDescription,
                normalizePhoneVN(phoneNumber),
                email,
                avatarUrl,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return sendError({ res, code: CODES.NOT_FOUND });
        }

        return sendSuccess({ res, data: { id } });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

adminDoctors.post("/", requireAuth, requireRole(["admin"]), async (req, res) => {
    const {
        name,
        title,
        specialization,
        yearsExperience,
        shortDescription,
        phoneNumber,
        email,
        avatarUrl
    } = req.body;

    if (!name || !phoneNumber || !avatarUrl) {
        return sendError({
            res,
            code: CODES.MISSING_FIELD
        });
    }

    try {
        const [users]: any = await pool.query(
            `SELECT id FROM users WHERE phone_number = ? LIMIT 1`,
            [normalizePhoneVN(phoneNumber)]
        );

        let userId: number;

        if (users.length > 0) {
            userId = users[0].id;
        } else {
            const [userResult]: any = await pool.query(
                `INSERT INTO users (
                    name,
                    phone_number,
                    role,
                    avatar_url,
                    created_at,
                    updated_at
                ) VALUES (?, ?, 'doctor', ?, NOW(), NOW())`,
                [
                    name,
                    normalizePhoneVN(phoneNumber),
                    avatarUrl
                ]
            );

            userId = userResult.insertId;
        }

        const [doctorResult]: any = await pool.query(
            `INSERT INTO doctors (
                user_id,
                name,
                title,
                specialization,
                years_experience,
                short_description,
                phone_number,
                email,
                avatar_url,
                is_available
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [
                userId,
                name,
                title || null,
                specialization || null,
                yearsExperience || null,
                shortDescription || null,
                normalizePhoneVN(phoneNumber),
                email || null,
                avatarUrl
            ]
        );

        const [rows]:any = await pool.query("SELECT * from doctors WHERE id = ? LIMIT 1", [doctorResult.insertId]);
        return sendSuccess({
            res,
            data: rows[0]
        });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

adminDoctors.post("/delete", requireAuth, requireRole(["admin"]), async (req, res) => {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        return sendError({
            res,
            code: CODES.MISSING_FIELD,
        });
    }

    try {
        const placeholders = ids.map(() => "?").join(",");

        const [result]: any = await pool.query(
            `DELETE FROM doctors WHERE id IN (${placeholders})`,
            ids
        );

        return sendSuccess({
            res,
            data: {
                deleted: result.affectedRows,
                ids: ids
            }
        });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


export default adminDoctors;
