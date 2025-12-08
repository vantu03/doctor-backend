import express from "express";
import cors from "cors";
import pool from "../database.ts";
import { CODES, sendSuccess, sendError } from "../types/ApiResponse.ts";
import { requireUserId } from "../requires.ts";

const services = express.Router();
services.use(cors());


services.get("/", async (req, res) => {
  try {
    const [rows]: any = await pool.query(
      `SELECT id, name, description, image, price, department_id
       FROM services`
    );

    return sendSuccess({ res, data: rows });

  } catch (err) {
    console.error(err);
    return sendError({ res, code: CODES.UNKNOWN_ERROR });
  }
});


export default services;
