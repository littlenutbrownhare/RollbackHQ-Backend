import { getSettings } from "../utils/getSettings.js";
import Settings from "../models/Settings.js";

// GET /api/settings
export const getSettingsController = async (req, res) => {
  try {
    const settings = await getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/settings
export const updateSettings = async (req, res) => {
  try {
    const { thresholdPercent } = req.body;
    if (typeof thresholdPercent !== "number" || thresholdPercent <= 0) {
      return res.status(400).json({ message: "thresholdPercent must be a positive number" });
    }
    const settings = await getSettings();
    settings.thresholdPercent = thresholdPercent;
    await settings.save();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};