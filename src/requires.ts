import pool from "./database.ts";
import { CODES, sendError } from "./types/response.ts";

export const requireAuth = async (req: any, res: any, next: any) => {
    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return sendError({ res, code: CODES.UNAUTHORIZED });
        }

        const token = authHeader.split(" ")[1];

        const [session]: any = await pool.query(
            `SELECT user_id 
             FROM user_sessions 
             WHERE auth_token = ?
               AND expires_at > NOW()
             LIMIT 1`,
            [token]
        );

        if (session.length === 0) {
            return sendError({ res, code: CODES.INVALID_TOKEN });
        }

        const userId = session[0].user_id;

        const [rows]: any = await pool.query(
            `SELECT id, name, role 
             FROM users 
             WHERE id = ?
             LIMIT 1`,
            [userId]
        );

        if (rows.length === 0) {
            return sendError({ res, code: CODES.UNAUTHORIZED });
        }

        req.user = rows[0];
        req.userId = rows[0].id;

        next();

    } catch (err) {
        console.error(err);
        return sendError({ res, code: CODES.UNKNOWN_ERROR });
    }
};

export const requireRole = (roles: string[]) => {
    return (req: any, res: any, next: any) => {
        if (!req.user) {
            return sendError({ res, code: CODES.UNAUTHORIZED });
        }

        if (!roles.includes(req.user.role)) {
            return sendError({res, code: CODES.FORBIDDEN, });
        }

        next();
    };
};
