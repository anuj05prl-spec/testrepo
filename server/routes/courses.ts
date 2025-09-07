import express from "express";
import { createClient } from "@supabase/supabase-js";

const router = express.Router();

const SUPABASE_URL = process.env.SUPABASE_URL ?? "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const supabase = SUPABASE_URL && SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY) : null;

// Simple in-memory catalog for paid courses (could be stored in DB later)
const courses = [
  { id: "jee", title: "JEE Exams", price: 4999, currency: "INR", description: "Advanced coaching for JEE preparation: Maths, Physics, Chemistry.", image: "/courses/jee.svg", alt: "JEE Exam course" },
  { id: "neet", title: "NEET Exams", price: 4499, currency: "INR", description: "Comprehensive NEET preparation with mock tests and doubt sessions.", image: "/courses/neet.svg", alt: "NEET Exam course" },
  { id: "boards", title: "Secondary Boards", price: 1999, currency: "INR", description: "Board exam focused courses for CBSE/ICSE/State boards.", image: "/courses/boards.svg", alt: "Secondary Boards course" },
  { id: "cuet", title: "CUET Exams", price: 2999, currency: "INR", description: "CUET preparatory course covering core subjects and strategies.", image: "/courses/cuet.svg", alt: "CUET Exam course" },
];

router.get("/", (_req, res) => {
  res.json(courses);
});

// Simple purchase endpoint: expects Authorization Bearer token (JWT created earlier)
router.post("/purchase", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
    const token = auth.slice(7);
    // We rely on JWT verification done elsewhere; decode to get sub
    // Instead of verifying here, verify with our JWT secret using jsonwebtoken
    const jwt = await import("jsonwebtoken");
    const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";
    let payload: any;
    try {
      payload = jwt.verify(token, JWT_SECRET) as any;
    } catch (err) {
      return res.status(401).json({ error: "Invalid token" });
    }

    const userId = payload.sub;
    const { courseId } = req.body as { courseId?: string };
    if (!courseId) return res.status(400).json({ error: "courseId required" });

    const course = courses.find((c) => c.id === courseId);
    if (!course) return res.status(404).json({ error: "Course not found" });

    if (!supabase) return res.status(500).json({ error: "Supabase not configured on server" });

    // Insert purchase record into purchases table via Supabase
    const { data, error } = await supabase.from("purchases").insert([{ user_id: userId, course_id: courseId, amount: course.price, currency: course.currency }]);
    if (error) {
      console.error(error);
      return res.status(500).json({ error: "DB error" });
    }

    res.json({ success: true, purchase: data?.[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/purchases", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
    const token = auth.slice(7);
    const jwt = await import("jsonwebtoken");
    const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";
    let payload: any;
    try {
      payload = jwt.verify(token, JWT_SECRET) as any;
    } catch (err) {
      return res.status(401).json({ error: "Invalid token" });
    }
    const userId = payload.sub;

    if (!supabase) return res.status(500).json({ error: "Supabase not configured on server" });

    const { data, error } = await supabase.from("purchases").select("id, course_id, amount, currency, created_at").eq("user_id", userId);
    if (error) return res.status(500).json({ error: "DB error" });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
