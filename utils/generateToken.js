import jwt from "jsonwebtoken";

// Creates a signed "ID badge" for a user that lasts 7 days
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export default generateToken;
