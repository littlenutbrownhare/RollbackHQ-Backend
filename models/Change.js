import mongoose from "mongoose";

const changeSchema = new mongoose.Schema(
  {
    recordId: { type: mongoose.Schema.Types.ObjectId, ref: "Record", required: true },
    oldValue: { type: Number, required: true },
    newValue: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "flagged", "approved", "rejected"],
      default: "pending",
    },
    reason: { type: String, default: null },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Change = mongoose.model("Change", changeSchema);
export default Change;