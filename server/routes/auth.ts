import express from "express";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createClient } from "@supabase/supabase-js";

const router = express.Router();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.warn("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to enable DB-backed auth.");
}

const supabase = SUPABASE_URL && SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY) : null;

function signToken(userId: string) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}

async function findUserByEmail(email: string) {
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.from("users").select("id, email, name, password_hash").eq("email", email.toLowerCase()).limit(1).maybeSingle();
  if (error) throw error;
  return data as any | null;
}

async function findUserById(id: string) {
  if (!supabase) throw new Error("Supabase not configured");
  const { data, error } = await supabase.from("users").select("id, email, name").eq("id", id).limit(1).maybeSingle();
  if (error) throw error;
  return data as any | null;
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body as { email?: string; password?: string; name?: string };
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    // Check Supabase
    if (!supabase) return res.status(500).json({ error: "Supabase not configured on server" });

    // Check existing
    const existing = await findUserByEmail(email);
    if (existing) return res.status(409).json({ error: "User already exists" });

    const password_hash = await bcrypt.hash(password, 10);

    const { data, error } = await supabase.from("users").insert([{ email: email.toLowerCase(), password_hash, name }]).select("id, email, name").single();
    if (error) {
      console.error("Supabase insert error:", error);
      return res.status(500).json({ error: "DB error" });
    }

    const token = signToken(data.id);
    res.status(201).json({ token, user: { id: data.id, email: data.email, name: data.name } });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });

    if (!supabase) return res.status(500).json({ error: "Supabase not configured on server" });

    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = signToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    (req as any).userId = payload.sub;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const user = await findUserById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ id: user.id, email: user.email, name: user.name });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
