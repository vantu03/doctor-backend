import express from "express";
import { requireAuth } from "../../requires.ts";
import adminDoctors from "./admin.doctor.ts";
import adminAuth from "./admin.auth.ts";
import adminUsers from "./admin.users.ts";
import adminBookings from "./admin.bookings.ts";
import adminDepartments from "./admin.departments.ts";

const adminRouter = express.Router();

adminRouter.use("/doctors", adminDoctors);
adminRouter.use("/auth", adminAuth);
adminRouter.use("/users", adminUsers);
adminRouter.use("/bookings", adminBookings);
adminRouter.use("/departments", adminDepartments);

export default adminRouter;
