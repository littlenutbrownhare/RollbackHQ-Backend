import express from "express";
import { proposeChange, getChanges, decideChange } from "../controllers/changeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, proposeChange);
router.get("/", protect, getChanges);
router.patch("/:id", protect, decideChange);

export default router;