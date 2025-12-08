import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";

const schedules = express.Router();
schedules.use(cors());

schedules.get("/", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT id, doctor_id, work_date
             FROM doctor_schedules
             ORDER BY doctor_id, work_date`
        );


        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

schedules.get("/slots", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT schedule_id, hour, minute, is_available
             FROM doctor_schedule_slots
             ORDER BY schedule_id, hour`
        );

        return sendSuccess({
            res,
            data: rows
        });

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});
export default schedules;
