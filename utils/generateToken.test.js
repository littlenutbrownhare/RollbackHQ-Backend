import jwt from "jsonwebtoken";
import generateToken from "./generateToken.js";

process.env.JWT_SECRET = "test_secret";

describe("generateToken", () => {
  test("creates a valid JWT containing the user id", () => {
    const token = generateToken("user123");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe("user123");
  });
  test("token has an expiry", () => {
    const token = generateToken("user123");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.exp).toBeDefined();
  });
});