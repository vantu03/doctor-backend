import express from 'express'

const auth = express.Router();

auth.post("/login", (req, res) => {
  res.json({ message: "Login OK" });
});

export default auth;
