import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import pool from "../database.ts";
const articles = express.Router();
articles.use(cors());

articles.get("/", async (req, res) => {
    try {
        const [rows]: any = await pool.query(
            `SELECT id, title, category, description, image, content, created_at
            FROM articles
             ORDER BY id`
        );

        return sendSuccess({ res, data: rows });
    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.DB_ERROR });
    }
});



export default articles;
