import mongoose from "mongoose";

const auditSchema = new mongoose.Schema({
  recordId: { type: mongoose.Schema.Types.ObjectId, ref: "Record", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null = system
  action: {
    type: String,
    enum: ["flagged", "approved", "rejected", "rolled-back", "deleted"],
    required: true,
  },
  detail: { type: String },
  timestamp: { type: Date, default: Date.now },
});

const AuditEntry = mongoose.model("AuditEntry", auditSchema);
export default AuditEntry;