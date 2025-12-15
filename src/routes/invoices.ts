import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/response.ts";
import pool from "../database.ts";
import { requireAuth } from "../requires.ts";

const invoices = express.Router();
invoices.use(cors());

invoices.get("/", requireAuth, async (req:any, res) => {
    const userId = req.userId;
    try {
        const [rows]: any = await pool.query(
            `SELECT id, booking_id, amount, status, payment_method, payment_at, description, created_at, updated_at
            FROM invoices
            WHERE user_id = ?
            ORDER BY id DESC`,
            [userId]
        );
        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

export default invoices;
