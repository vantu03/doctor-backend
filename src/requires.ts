
import pool from "./database.ts";
import { CODES, sendError } from "./types/ApiResponse.ts";

export const requireUserId = async (req: any, res: any, next: any) => {
    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError({ res, code: CODES.UNAUTHORIZED });
        }

        const token = authHeader.split(" ")[1];

        const [rows]: any = await pool.query(
            `SELECT user_id 
             FROM user_session 
             WHERE auth_token = ?
               AND expires_at > NOW()
             LIMIT 1`,
            [token]
        );

        if (rows.length === 0) {
            return sendError({ res, code: CODES.INVALID_TOKEN });
        }

        req.userId = rows[0].user_id;

        next();

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.UNKNOWN_ERROR });
    }
};
