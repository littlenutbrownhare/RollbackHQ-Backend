import Change from "../models/Change.js";
import Record from "../models/Record.js";
import Snapshot from "../models/Snapshot.js";

// GET /api/analytics — the AI Trust Report
export const getAnalytics = async (req, res) => {
  try {
    // 1. Count changes grouped by status
    const byStatusRaw = await Change.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const byStatus = { pending: 0, flagged: 0, approved: 0, rejected: 0 };
    byStatusRaw.forEach((row) => {
      byStatus[row._id] = row.count;
    });

    // 2. Totals
    const totalChanges = await Change.countDocuments();
    const totalRecords = await Record.countDocuments({ deletedAt: null });
    const totalSnapshots = await Snapshot.countDocuments();

    // 3. Flag rate
    const flagRate = totalChanges > 0
      ? Math.round((byStatus.flagged / totalChanges) * 100)
      : 0;

    // 4. Most-corrected records (top 5 by change count)
    const mostCorrected = await Change.aggregate([
      { $group: { _id: "$recordId", changeCount: { $sum: 1 } } },
      { $sort: { changeCount: -1 } },
      { $limit: 5 },
    ]);

    // 5. The report
    res.json({
      totals: {
        records: totalRecords,
        changes: totalChanges,
        snapshots: totalSnapshots,
      },
      changesByStatus: byStatus,
      flagRate,
      mostCorrectedRecords: mostCorrected,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};