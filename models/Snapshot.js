import mongoose from "mongoose";

const snapshotSchema = new mongoose.Schema({
  recordId: { type: mongoose.Schema.Types.ObjectId, ref: "Record", required: true },
  version: { type: Number, required: true },
  value: { type: Number, required: true },
  label: {
    type: String,
    enum: ["initial", "auto-captured", "approved", "rolled-back"],
    default: "auto-captured",
  },
  capturedAt: { type: Date, default: Date.now },
});

const Snapshot = mongoose.model("Snapshot", snapshotSchema);
export default Snapshot;