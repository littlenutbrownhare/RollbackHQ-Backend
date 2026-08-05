// Pure functions — no database, no Express. Just the safety logic.
// (Ported from P4's simulateChange.js, exactly as planned.)

// Percent change between two numbers (absolute value)
export const getPercentChange = (oldValue, newValue) => {
  if (typeof oldValue !== "number" || oldValue === 0) return null;
  return Math.abs(((newValue - oldValue) / oldValue) * 100);
};

// Decide whether a proposed change should be flagged
export const evaluateChange = (oldValue, newValue, thresholdPercent) => {
  const percent = getPercentChange(oldValue, newValue);

  if (percent !== null && percent > thresholdPercent) {
    return {
      status: "flagged",
      reason: `Change of ${Math.round(percent)}% exceeds ${thresholdPercent}% threshold — likely AI error`,
    };
  }
  return { status: "pending", reason: null };
};