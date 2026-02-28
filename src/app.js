import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

import authRoutes from "./routes/authRoutes.js";
app.use("/api/auth", authRoutes);

import userRoutes from "./routes/userRoutes.js";
app.use("/api/user", userRoutes);

import projectRoutes from "./routes/projectRoutes.js";
app.use("/api/projects", projectRoutes);

import dashboardRoutes from "./routes/dashboardRoutes.js";
app.use("/api/dashboard", dashboardRoutes);

import aiRoutes from "./routes/aiRoutes.js";
app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("GrowthSync API Running 🚀");
});

export default app;
