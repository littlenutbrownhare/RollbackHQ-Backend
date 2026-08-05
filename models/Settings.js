import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  thresholdPercent: { type: Number, default: 500 },
});

const Settings = mongoose.model("Settings", settingsSchema);
export default Settings;