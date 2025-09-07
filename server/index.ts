import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleChatStream } from "./routes/chat";
import authRouter from "./routes/auth";
import questionsRouter from "./routes/questions";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // AI chat streaming endpoint (SSE). Client POSTs { message } to this path and reads an SSE stream response.
  app.post("/api/chat-stream", handleChatStream);

  // Auth routes
  app.use("/api/auth", authRouter);


  // Questions API
  app.use("/api/questions", questionsRouter);

  return app;
}
