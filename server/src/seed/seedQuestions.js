import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Question from "../models/Question.js";
import { QUESTIONS } from "./questions.data.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, "../../.env");

dotenv.config({ path: envPath });

async function seedQuestions() {
  let conn = null;
  try {
    conn = await connectDB();
  } catch (error) {
    console.error(`[seed] Failed to connect to MongoDB: ${error.message}`);
    process.exit(1);
  }

  if (!conn || mongoose.connection.readyState !== 1) {
    console.error(
      `[seed] MongoDB is unreachable. Check that MongoDB is running and MONGO_URI is set in ${envPath}.`
    );
    process.exit(1);
  }

  try {
    const operations = QUESTIONS.map((question) => ({
      updateOne: {
        filter: { prompt: question.prompt, isCustom: false },
        update: { $set: question },
        upsert: true,
      },
    }));

    const result = await Question.bulkWrite(operations, { ordered: false });
    const upsertedCount = result.upsertedCount ?? 0;
    const modifiedCount = result.modifiedCount ?? 0;
    const matchedCount = result.matchedCount ?? 0;

    const subjectCounts = await Question.aggregate([
      { $match: { isCustom: false, scope: "global" } },
      { $group: { _id: "$subject", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const totalGlobal = subjectCounts.reduce((sum, entry) => sum + entry.count, 0);

    console.log(
      `[seed] Seeded ${QUESTIONS.length} questions (upserted: ${upsertedCount}, matched: ${matchedCount}, modified: ${modifiedCount}).`
    );
    console.log(`[seed] Total global questions in database: ${totalGlobal}`);
    for (const entry of subjectCounts) {
      console.log(`  - ${entry._id}: ${entry.count}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("[seed] Error seeding questions:", error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close().catch(() => {});
    }
    process.exit(1);
  }
}

seedQuestions();
