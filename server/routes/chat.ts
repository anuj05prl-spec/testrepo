import { Request, Response } from "express";

export async function handleChatStream(req: Request, res: Response) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const message = (req.body && req.body.message) || "";

    // SSE headers
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    // heartbeat to keep connection alive
    const heartbeat = setInterval(() => {
      res.write(`: heartbeat\n\n`);
    }, 15000);

    if (!apiKey) {
      // No key configured — return an error message via SSE and finish
      res.write(`event: error\ndata: ${JSON.stringify({ error: "GEMINI_API_KEY not set on server" })}\n\n`);
      clearInterval(heartbeat);
      res.end();
      return;
    }

    // Try both v1beta2 and v1 endpoints in case one path isn't available in the user's project
    const model = "gemini-2.5-flash";
    const endpoints = [
      `https://generativelanguage.googleapis.com/v1beta2/models/${model}:generate?key=${encodeURIComponent(apiKey)}`,
      `https://generativelanguage.googleapis.com/v1/models/${model}:generate?key=${encodeURIComponent(apiKey)}`,
    ];

    const payload = {
      // Send a simple prompt compatible with the generate endpoint
      prompt: { text: message },
      temperature: 0.2,
      maxOutputTokens: 512,
    } as any;

    let lastError: { status: number; body: string; url: string; statusText?: string } | null = null;
    let json: any = null;

    for (const url of endpoints) {
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!r.ok) {
          const text = await r.text();
          lastError = { status: r.status, body: text, url, statusText: r.statusText };
          // try next endpoint
          continue;
        }

        json = await r.json();
        lastError = null;
        break;
      } catch (err: any) {
        lastError = { status: 0, body: String(err?.message || err), url };
        continue;
      }
    }

    if (!json) {
      res.write(`event: error\ndata: ${JSON.stringify({ error: "Failed to call Gemini endpoints", lastError })}\n\n`);
      clearInterval(heartbeat);
      res.end();
      return;
    }

    // Try multiple possible response shapes from the API
    let reply = "";
    if (json?.candidates && Array.isArray(json.candidates) && json.candidates[0]) {
      if (typeof json.candidates[0].content === "string") reply = json.candidates[0].content;
      else if (Array.isArray(json.candidates[0].content)) {
        reply = json.candidates[0].content.map((c: any) => c.text || c).join("");
      } else if (json.candidates[0].output) reply = json.candidates[0].output;
    }
    if (!reply && json?.output && Array.isArray(json.output) && json.output[0]) {
      if (typeof json.output[0].content === "string") reply = json.output[0].content;
      else if (Array.isArray(json.output[0].content)) reply = json.output[0].content.map((c: any) => c.text || c).join("");
    }
    if (!reply && typeof json?.text === "string") reply = json.text;
    if (!reply && json?.candidates && Array.isArray(json.candidates) && json.candidates[0]?.message) {
      // chat-like response shape
      const msg = json.candidates[0].message;
      if (typeof msg === 'string') reply = msg; else if (msg?.content) reply = Array.isArray(msg.content) ? msg.content.map((c: any) => c.text || c).join('') : String(msg.content);
    }
    if (!reply) reply = JSON.stringify(json);

    // Stream the reply as a single SSE "message" event, chunked into smaller pieces to emulate streaming
    const chunkSize = 100; // characters per chunk
    for (let i = 0; i < reply.length; i += chunkSize) {
      const chunk = reply.slice(i, i + chunkSize);
      res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
      await new Promise((r) => setTimeout(r, 30));
    }

    // final event
    res.write(`event: done\ndata: ${JSON.stringify({ finished: true })}\n\n`);
    clearInterval(heartbeat);
    res.end();
  } catch (err: any) {
    try {
      res.write(`event: error\ndata: ${JSON.stringify({ error: err?.message || String(err) })}\n\n`);
      res.end();
    } catch (e) {
      // ignore
    }
  }
}
