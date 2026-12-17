import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const PORT = Number(process.env.PORT) || 5000;

connectDB();

app.listen(PORT, () => {
  console.log(
    `[server] brainblitz-api listening on http://localhost:${PORT} (${process.env.NODE_ENV || "development"})`
  );
});
