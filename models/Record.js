import mongoose from "mongoose";

const recordSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    field: { type: String, required: true },
    value: { type: Number, required: true },
    deletedAt: { type: Date, default: null },  // soft delete: null = alive
  },
  { timestamps: true }
);

const Record = mongoose.model("Record", recordSchema);
export default Record;