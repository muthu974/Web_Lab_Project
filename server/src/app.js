import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/auth.routes.js";
import healthRoutes from "./routes/health.routes.js";
import mistakesRoutes from "./routes/mistakes.routes.js";
import questionsRoutes from "./routes/questions.routes.js";
import sessionsRoutes from "./routes/sessions.routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/sessions", sessionsRoutes);
app.use("/api/mistakes", mistakesRoutes);

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: "Not Found",
    path: req.originalUrl,
  });
});

app.use((err, req, res, _next) => {
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    ok: false,
    error: err.message || "Internal Server Error",
  });
});

export default app;
