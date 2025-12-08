import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";

const doctors = express.Router();
doctors.use(cors());

doctors.get("/", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT id, name, title, years_experience, specialization, short_description, is_available, avatar_url
            FROM doctors
             ORDER BY id`
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

//
doctors.get("/departments", async (req, res) => {
    try {
        const [rows]: any = await pool.query(`SELECT doctor_id, department_id FROM doctor_departments`);

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


export default doctors;
