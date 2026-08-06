import Record from "../models/Record.js";
import Snapshot from "../models/Snapshot.js";
import AuditEntry from "../models/AuditEntry.js";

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

// GET /api/records/:id/snapshots — the version timeline
export const getRecordSnapshots = async (req, res) => {
  try {
    const snapshots = await Snapshot.find({ recordId: req.params.id }).sort({ version: -1 });
    res.json(snapshots);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/records/:id/rollback — restore a chosen snapshot's value
export const rollbackRecord = async (req, res) => {
  try {
    const { snapshotId } = req.body;
    const record = await Record.findById(req.params.id);
    if (!record || record.deletedAt) {
      return res.status(404).json({ message: "Record not found" });
    }

    const snapshot = await Snapshot.findById(snapshotId);
    if (!snapshot) {
      return res.status(404).json({ message: "Snapshot not found" });
    }

    // 1. Restore the value
    record.value = snapshot.value;
    await record.save();

    // 2. Rolling back is itself an event — capture a new snapshot
    const versionCount = await Snapshot.countDocuments({ recordId: record._id });
    await Snapshot.create({
      recordId: record._id,
      version: versionCount + 1,
      value: snapshot.value,
      label: "rolled-back",
    });

    // 3. Audit it, attributed to the user
    await AuditEntry.create({
      recordId: record._id,
      userId: req.user._id,
      action: "rolled-back",
      detail: `restored to value ${snapshot.value}`,
    });

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};