import { Router } from "express";
import { getDbStatus } from "../config/db.js";

const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    ok: true,
    service: "brainblitz-api",
    environment: process.env.NODE_ENV || "development",
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
