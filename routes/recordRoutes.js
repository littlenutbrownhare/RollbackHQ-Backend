import express from "express";
import { getRecords, createRecord, softDeleteRecord } from "../controllers/recordController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every route here is protected by the auth gate
router.get("/", protect, getRecords);
router.post("/", protect, createRecord);
router.delete("/:id", protect, softDeleteRecord);

export default router;