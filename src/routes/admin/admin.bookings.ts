import express from "express";
import cors from "cors";
import { CODES, sendError, sendSuccess } from "../../types/response.ts";
import pool from "../../database.ts";
import { requireAuth, requireRole } from "../../requires.ts";

const adminBookings = express.Router();
adminBookings.use(cors());

adminBookings.get(
    "/",
    requireAuth,
    requireRole(["admin", "doctor"]),
    async (req, res) => {
        try {
            const [rows]: any = await pool.query(
                `
                SELECT * FROM bookings ORDER BY id DESC
                `
            );

            return sendSuccess({ res, data: rows });
        } catch (err) {
            console.error(err);
            return sendError({ res, code: CODES.DB_ERROR });
        }
    }
);


export default adminBookings;
