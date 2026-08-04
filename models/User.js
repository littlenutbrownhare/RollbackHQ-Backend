import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,        // no two users with the same email
      lowercase: true,     // store emails consistently
      trim: true,          // strip accidental spaces
    },
    passwordHash: {
      type: String,
      required: true,      // we store the HASH, never the real password
    },
    role: {
      type: String,
      enum: ["steward", "viewer"],  // only these two allowed
      default: "steward",
    },
  },
  { timestamps: true }     // auto-adds createdAt & updatedAt
);

const User = mongoose.model("User", userSchema);

export default User;