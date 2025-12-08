import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import crypto from "crypto";
import { existsSync, mkdirSync } from "fs";
import { CODES, sendError, sendSuccess } from "../types/ApiResponse.ts";
import { requireUserId } from "../requires.ts";

const upload = express.Router();
upload.use(cors());

if (!existsSync("uploads")) {
  mkdirSync("uploads");
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    const filename = `${crypto.randomBytes(64).toString("hex")}${ext}`;
    cb(null, filename);
  },
});

const uploader = multer({ storage });

upload.post("/image", requireUserId, uploader.single("image"), (req:any, res) => {
  if (!req.file) {
    return sendError({ res, code: CODES.MISSING_FIELD});
  }

  const fullUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    return sendSuccess({
        res,
        data: { url: fullUrl }
    });

});

export default upload;
