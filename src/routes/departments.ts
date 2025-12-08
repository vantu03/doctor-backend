import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";
const departments = express.Router();
departments.use(cors());

departments.get("/", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT id, name, short_description, description, group_id
            FROM departments
             ORDER BY group_id, id`
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


departments.get("/groups", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            "SELECT id, name, description FROM department_groups ORDER BY id ASC"
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        return sendError({ res, code: CODES.DB_ERROR });
    }
});


export default departments;
