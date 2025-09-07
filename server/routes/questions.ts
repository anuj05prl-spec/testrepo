import express from "express";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

const router = express.Router();

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const supabase = SUPABASE_URL && SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY) : null;

// Load local fallback questions
let localQuestions: any[] = [];
try {
  const p = path.resolve(__dirname, "../data/questions.json");
  const raw = fs.readFileSync(p, "utf-8");
  localQuestions = JSON.parse(raw);
} catch (e) {
  console.warn("No local questions data found or failed to parse", e);
}

// GET /api/questions?class=10&subject=Math&limit=10
router.get("/", async (req, res) => {
  try {
    const cls = parseInt(String(req.query.class || req.query.cls || 10), 10) || 10;
    const subject = String(req.query.subject || "");
    const limit = Math.min(50, parseInt(String(req.query.limit || 10), 10) || 10);

    // For higher classes prefer harder questions; ordering by difficulty desc for classes >=9
    let order: "asc" | "desc" = "asc";
    if (cls >= 9) order = "desc";

    if (supabase) {
      let query = supabase.from("questions").select("id, class, subject, difficulty, question, choices, answer").eq("class", cls);
      if (subject) query = query.eq("subject", subject);
      query = query.order("difficulty", { ascending: order === "asc" }).limit(limit);

      const { data, error } = await query;
      if (error) return res.status(500).json({ error: "DB error" });

      res.json(data);
      return;
    }

    // Fallback to localQuestions
    let results = localQuestions.filter((q) => Number(q.class) === Number(cls));
    if (subject) results = results.filter((q) => String(q.subject).toLowerCase() === String(subject).toLowerCase());
    // sort by difficulty
    results.sort((a, b) => (order === "desc" ? b.difficulty - a.difficulty : a.difficulty - b.difficulty));
    results = results.slice(0, limit);

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
