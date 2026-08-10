import express from "express";
import { proposeChange, getChanges, decideChange } from "../controllers/changeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * /api/changes:
 *   post:
 *     summary: Propose an AI change (snapshot + validate)
 *     tags: [Changes]
 *     responses:
 *       201: { description: Change created (pending or flagged) }
 *   get:
 *     summary: List changes (optional ?status= filter)
 *     tags: [Changes]
 *     responses:
 *       200: { description: Array of changes }
 */
router.post("/", protect, proposeChange);
router.get("/", protect, getChanges);
router.patch("/:id", protect, decideChange);

export default router;