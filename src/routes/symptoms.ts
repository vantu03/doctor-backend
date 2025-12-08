import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";

const symptoms = express.Router();
symptoms.use(cors());

symptoms.get("/", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT id, group_id, name, description
             FROM symptoms
             ORDER BY group_id`
        );


        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});

export default symptoms;
