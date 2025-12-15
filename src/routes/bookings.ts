import express from "express";
import cors from 'cors';
import  { CODES, sendError, sendSuccess } from "../types/response.ts";
import { requireAuth } from "../requires.ts";
import pool from "../database.ts";
const bookings = express.Router();
bookings.use(cors());


bookings.post("/", requireAuth, async (req: any, res) => {
  try {
    const { patientName, symptoms, images, description, department, doctor, slot } = req.body;

    if (!symptoms || !images || !department || !doctor || !slot) {
      return sendError({ res, code: CODES.MISSING_FIELD });
    }

    const user_id = req.userId;
    const patient_name = patientName;
    const department_id = department.id;
    const doctor_id = doctor.id;
    const schedule_id = slot.id;
    const work_date = new Date(slot.date).toISOString().split("T")[0];
    const work_hour = slot.time.hour;
    const work_minute = slot.time.minute;

    const [result]: any = await pool.query(
      `INSERT INTO bookings 
      (user_id, department_id, doctor_id, patient_name, symptoms, images, description, schedule_id, work_date, work_hour, work_minute)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user_id,
        department_id,
        doctor_id,
        patient_name,
        JSON.stringify(symptoms || []),
        JSON.stringify(images || []),
        description || null,
        schedule_id,
        work_date,
        work_hour,
        work_minute
      ]
    );
    
    await pool.query(
      `UPDATE doctor_schedule_slots SET is_available = 0 WHERE schedule_id = ? AND hour = ? AND minute = ?`,
      [schedule_id, work_hour, work_minute]
    );



    return sendSuccess({
      res,
      data: { booking_id: result.insertId }
    });

  } catch (err) {
    console.error(err);
    return sendError({ res, code: CODES.UNKNOWN_ERROR });
  }
});
bookings.get("/historys", requireAuth, async (req: any, res) => {
  try {
    const user_id = req.userId;

    const [rows]: any = await pool.query(
      `SELECT 
        id,
        user_id,
        department_id,
        doctor_id,
        patient_name,
        symptoms,
        images,
        description,
        schedule_id,
        work_date,
        work_hour,
        work_minute,
        status,
        created_at,
        updated_at
      FROM bookings
      WHERE user_id = ?
      ORDER BY created_at DESC`,
      [user_id]
    );

    return sendSuccess({
      res,
      data: rows
    });

  } catch (err) {
    console.error(err);
    return sendError({ res, code: CODES.UNKNOWN_ERROR });
  }
});



export default bookings;
