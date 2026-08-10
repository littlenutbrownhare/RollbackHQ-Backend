import { getPercentChange, evaluateChange } from "./ruleEngine.js";

describe("getPercentChange", () => {
  test("calculates a normal percent increase", () => {
    expect(getPercentChange(100, 150)).toBe(50);
  });
  test("calculates a percent decrease as absolute value", () => {
    expect(getPercentChange(100, 50)).toBe(50);
  });
  test("returns null when old value is zero", () => {
    expect(getPercentChange(0, 100)).toBeNull();
  });
  test("returns 0 for no change", () => {
    expect(getPercentChange(100, 100)).toBe(0);
  });
});

describe("evaluateChange", () => {
  test("flags a change above the threshold", () => {
    const result = evaluateChange(100, 10000, 500);
    expect(result.status).toBe("flagged");
    expect(result.reason).toMatch(/exceeds/);
  });
  test("keeps a small change pending", () => {
    const result = evaluateChange(100, 110, 500);
    expect(result.status).toBe("pending");
    expect(result.reason).toBeNull();
  });
  test("a change exactly at the threshold stays pending", () => {
    const result = evaluateChange(100, 600, 500);
    expect(result.status).toBe("pending");
  });
  test("just over the threshold is flagged", () => {
    const result = evaluateChange(100, 601, 500);
    expect(result.status).toBe("flagged");
  });
});