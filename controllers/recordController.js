import Record from "../models/Record.js";
import Snapshot from "../models/Snapshot.js";

// GET /api/records  (optional ?includeDeleted=true)
export const getRecords = async (req, res) => {
  try {
    const filter = req.query.includeDeleted === "true" ? {} : { deletedAt: null };
    const records = await Record.find(filter).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/records
export const createRecord = async (req, res) => {
  try {
    const { name, field, value } = req.body;
    if (!name || !field || value === undefined) {
      return res.status(400).json({ message: "name, field and value are required" });
    }

    const record = await Record.create({ name, field, value });

    // Capture the initial snapshot (v1) so history starts from birth
    await Snapshot.create({
      recordId: record._id,
      version: 1,
      value: record.value,
      label: "initial",
      capturedAt: new Date(),
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/records/:id  (soft delete)
export const softDeleteRecord = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record || record.deletedAt) {
      return res.status(404).json({ message: "Record not found" });
    }

    record.deletedAt = new Date();   // mark deleted, don't remove
    await record.save();

    res.status(204).send();  // 204 = success, no content to return
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};