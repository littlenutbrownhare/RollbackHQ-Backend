import Change from "../models/Change.js";
import Record from "../models/Record.js";
import Snapshot from "../models/Snapshot.js";
import AuditEntry from "../models/AuditEntry.js";
import { evaluateChange } from "../utils/ruleEngine.js";
import { getSettings } from "../utils/getSettings.js";

// POST /api/changes  — an AI proposes a change
export const proposeChange = async (req, res) => {
  try {
    const { recordId, newValue } = req.body;
    if (!recordId || newValue === undefined) {
      return res.status(400).json({ message: "recordId and newValue are required" });
    }

    const record = await Record.findById(recordId);
    if (!record || record.deletedAt) {
      return res.status(404).json({ message: "Record not found" });
    }

    // 1. SNAPSHOT FIRST — capture the current value before anything else
    const versionCount = await Snapshot.countDocuments({ recordId });
    await Snapshot.create({
      recordId,
      version: versionCount + 1,
      value: record.value,
      label: "auto-captured",
    });

    // 2. VALIDATE against the configurable threshold
    const settings = await getSettings();
    const { status, reason } = evaluateChange(
      record.value,
      newValue,
      settings.thresholdPercent
    );

    // 3. STORE the change (record value is NOT touched — only proposals)
    const change = await Change.create({
      recordId,
      oldValue: record.value,
      newValue,
      status,
      reason,
    });

    // 4. If flagged, log it as a SYSTEM audit entry (no user)
    if (status === "flagged") {
      await AuditEntry.create({
        recordId,
        userId: null,
        action: "flagged",
        detail: reason,
      });
    }

    res.status(201).json(change);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/changes  (optional ?status=pending|flagged|approved|rejected)
export const getChanges = async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const changes = await Change.find(filter).sort({ createdAt: -1 });
    res.json(changes);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/changes/:id  — a human approves or rejects (ONE call, THREE entities)
export const decideChange = async (req, res) => {
  try {
    const { decision } = req.body;   // "approve" or "reject"
    if (!["approve", "reject"].includes(decision)) {
      return res.status(400).json({ message: "decision must be 'approve' or 'reject'" });
    }

    const change = await Change.findById(req.params.id);
    if (!change) {
      return res.status(404).json({ message: "Change not found" });
    }

    // Guard: can't decide something already decided
    if (change.status === "approved" || change.status === "rejected") {
      return res.status(409).json({ message: `Change already ${change.status}` });
    }

    if (decision === "approve") {
      // ENTITY 1: the record gets the new value
      const record = await Record.findById(change.recordId);
      record.value = change.newValue;
      await record.save();
    }
    // (reject: record is NOT touched — that's the whole point)

    // ENTITY 2: the change status flips, attributed to the user
    change.status = decision === "approve" ? "approved" : "rejected";
    change.decidedBy = req.user._id;
    change.decidedAt = new Date();
    await change.save();

    // ENTITY 3: an audit entry, attributed to the user
    await AuditEntry.create({
      recordId: change.recordId,
      userId: req.user._id,
      action: change.status,
      detail: `${change.oldValue} → ${change.newValue}`,
    });

    res.json(change);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};