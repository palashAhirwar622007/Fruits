import path from "path";
import dotenv from "dotenv";

// Load environment variables from backend/.env and project root .env
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import apiRoutes from "./routes";

const app = express();
const PORT = Number(process.env.PORT || process.env.BACK_PORT || 7000);
const FRONT_PORT = process.env.FRONT_PORT || "5173";

// 1. Core Middlewares
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile, curl) or localhost origins
      if (
        !origin ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`,
    );
  });
  next();
});

// 2. Base & Test Endpoints
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    message: "Fruit Backend API is running",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      fruits: "/api/fruits",
      dailyFruit: "/api/fruits/daily",
    },
  });
});

// 3. Mount Modular API Routes
app.use("/api", apiRoutes);

// 4. 404 Route Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 5. Centralized Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled Server Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// 6. Connect to Database & Start Server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Server listening on http://localhost:${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🍎 All Fruits:   http://localhost:${PORT}/api/fruits`);
    console.log(`🥭 Daily Fruit:  http://localhost:${PORT}/api/fruits/daily`);
  });
};

startServer();

export default app;
