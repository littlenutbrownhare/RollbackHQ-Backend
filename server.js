import connectDB from "./config/db.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import changeRoutes from "./routes/changeRoutes.js";

// Load variables from the .env file into process.env
dotenv.config(); connectDB();


const app = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware (runs on every request, in order) ----
app.use(helmet());          // sets secure HTTP headers
app.use(cors());            // lets your React frontend call this API
app.use(express.json());    // parses incoming JSON request bodies
app.use("/api/auth", authRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/changes", changeRoutes);

// ---- A test route ----
app.get("/", (req, res) => {
  res.json({ message: "RollbackHQ API is running 🚀" });
});

// ---- Start the server ----
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});