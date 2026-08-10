import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getRecords, createRecord, softDeleteRecord, getRecordSnapshots, rollbackRecord } from "../controllers/recordController.js";

const router = express.Router();

// Every route here is protected by the auth gate
/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: List all records (excludes soft-deleted)
 *     tags: [Records]
 *     responses:
 *       200: { description: Array of records }
 *   post:
 *     summary: Create a protected record
 *     tags: [Records]
 *     responses:
 *       201: { description: Record created with a v1 snapshot }
 */
router.get("/", protect, getRecords);
router.post("/", protect, createRecord);
router.delete("/:id", protect, softDeleteRecord);
router.get("/:id/snapshots", protect, getRecordSnapshots);
router.post("/:id/rollback", protect, rollbackRecord);

export default router;