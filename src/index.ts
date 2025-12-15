import express from 'express';
import cors from 'cors';
import morgan from "morgan";
import path from 'path';
import CONFIG from './config.ts';

import auth from './routes/auth.ts';
import departments from './routes/departments.ts';
import doctors from './routes/doctors.ts';
import schedules from './routes/schedules.ts';
import symptoms from './routes/symptoms.ts';
import upload from './routes/upload.ts';
import bookings from './routes/bookings.ts';
import articles from './routes/articles.ts';
import services from './routes/services.ts';
import invoices from './routes/invoices.ts'
import admin from './routes/admin/index.ts'

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routing
app.use("/auth", auth);
app.use("/departments", departments);
app.use("/doctors", doctors);
app.use("/schedules", schedules);
app.use("/symptoms", symptoms);
app.use("/upload", upload);
app.use("/bookings", bookings);
app.use("/articles", articles);
app.use("/services", services);
app.use("/invoices", invoices);
app.use("/admin", admin);

app.listen(Number(CONFIG.PORT), '0.0.0.0', () => {
  console.log(`Server running on port ${CONFIG.PORT}`);
});
