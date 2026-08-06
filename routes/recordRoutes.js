import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getRecords, createRecord, softDeleteRecord, getRecordSnapshots, rollbackRecord } from "../controllers/recordController.js";

const router = express.Router();

// Every route here is protected by the auth gate
router.get("/", protect, getRecords);
router.post("/", protect, createRecord);
router.delete("/:id", protect, softDeleteRecord);
router.get("/:id/snapshots", protect, getRecordSnapshots);
router.post("/:id/rollback", protect, rollbackRecord);

export default router;