import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../../types/response.ts";
import pool from "../../database.ts";
import { requireAuth, requireRole } from "../../requires.ts";

const adminUsers = express.Router();
adminUsers.use(cors());

adminUsers.get("/", requireAuth, requireRole(['admin']), async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT  * FROM users ORDER BY id DESC`
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

adminUsers.post("/update", requireAuth, requireRole(['admin']), async (req, res) => {
    try {
        const {
            id,
            name,
            phoneNumber,
            avatarUrl,
            role,
            birthDay,
            zaloId,
            passwordHash,
        } = req.body;

        if (!id || !role || !phoneNumber || !name) {
            return sendError({ 
                res, 
                code: CODES.MISSING_FIELD,
            });
        }
        const [check]: any = await pool.query(
            "SELECT id FROM users WHERE id = ?",
            [id]
        );

        if (check.length === 0) {
            return sendError({
                res,
                code: CODES.NOT_FOUND,
            });
        }

        const [result]: any = await pool.query(
            `
            UPDATE users SET
                name = ?,
                phone_number = ?,
                avatar_url = ?,
                role = ?,
                birth_day = ?,
                zalo_id = ?,
                password_hash = IF(? = '' OR ? IS NULL, password_hash, ?)
            WHERE id = ?
            `,
            [
                name,
                phoneNumber,
                avatarUrl,
                role,
                birthDay,
                zaloId,
                
                // Password logic
                passwordHash,
                passwordHash,
                passwordHash,

                id
            ]
        );

        if (result.affectedRows === 0) {
            return sendError({
                res,
                code: CODES.DB_ERROR
            });
        }

        // Lấy lại dữ liệu mới
        const [updated]: any = await pool.query(
            "SELECT * FROM users WHERE id = ?",
            [id]
        );

        return sendSuccess({
            res,
            data: updated[0]
        });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

adminUsers.post("/delete", requireAuth, requireRole(["admin"]), async (req, res) => {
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
            `DELETE FROM users WHERE id IN (${placeholders})`,
            ids
        );

        return sendSuccess({
            res,
            data: {
                deleted: result.affectedRows,
                ids
            }
        });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


export default adminUsers;
