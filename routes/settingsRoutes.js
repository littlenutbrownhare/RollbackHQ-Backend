import express from "express";
import { getSettingsController, updateSettings } from "../controllers/settingsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getSettingsController);
router.patch("/", protect, updateSettings);

export default router;