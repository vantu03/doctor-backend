
import express from "express";
import cors from "cors";
import { CODES, sendError, sendSuccess } from "../../types/response.ts";
import pool from "../../database.ts";
import { requireAuth, requireRole } from "../../requires.ts";

const adminDepartments = express.Router();
adminDepartments.use(cors());

adminDepartments.get(
    "/",
    requireAuth,
    requireRole(["admin"]),
    async (req, res) => {
        try {
            const [rows]: any = await pool.query(
                "SELECT * FROM department_groups ORDER BY id DESC"
            );

            return sendSuccess({ res, data: rows });
        } catch (err) {
            console.error(err);
            return sendError({ res, code: CODES.DB_ERROR });
        }
    }
);

adminDepartments.get(
    "/groups",
    requireAuth,
    requireRole(["admin"]),
    async (req, res) => {

        try {
            const [rows]: any = await pool.query(
                "SELECT * FROM department_groups ORDER BY id DESC",
            );

            return sendSuccess({ res, data: rows });
        } catch (err) {
            console.error(err);
            return sendError({ res, code: CODES.DB_ERROR });
        }
    }
);

export default adminDepartments;
