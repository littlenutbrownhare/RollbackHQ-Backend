import Settings from "../models/Settings.js";

// Always returns the single settings doc, creating it on first use
export const getSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({ thresholdPercent: 500 });
  }
  return settings;
};