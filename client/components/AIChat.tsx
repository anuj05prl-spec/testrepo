// import React, { useState, useRef } from "react";

// export default function AIChat() {
//   const [input, setInput] = useState("");
//   const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
//   const [loading, setLoading] = useState(false);
//   const controllerRef = useRef<AbortController | null>(null);

//   const appendAssistant = (text: string, replaceLast = false) => {
//     setMessages((m) => {
//       if (replaceLast) {
//         const copy = [...m];
//         const last = copy[copy.length - 1];
//         if (last && last.role === "assistant") {
//           copy[copy.length - 1] = { role: "assistant", text: last.text + text };
//           return copy;
//         }
//       }
//       return [...m, { role: "assistant", text }];
//     });
//   };

//   const send = async () => {
//     if (!input.trim()) return;
//     const msg = input.trim();
//     setMessages((m) => [...m, { role: "user", text: msg }]);
//     setInput("");
//     setLoading(true);

//     controllerRef.current = new AbortController();
//     try {
//       const res = await fetch("/api/chat-stream", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ message: msg }),
//         signal: controllerRef.current.signal,
//       });

//       if (!res.ok || !res.body) {
//         const text = await res.text();
//         appendAssistant("Error: " + text);
//         setLoading(false);
//         return;
//       }

//       const reader = res.body.getReader();
//       const decoder = new TextDecoder();
//       let partial = "";
//       // create initial assistant message
//       appendAssistant("", false);

//       while (true) {
//         const { value, done } = await reader.read();
//         if (done) break;
//         const chunk = decoder.decode(value);
//         partial += chunk;

//         // The server sends SSE-like framed events; try to extract data: fields
//         // Split by double newlines to get events
//         const parts = partial.split(/\n\n/);
//         partial = parts.pop() || ""; // incomplete tail
//         for (const p of parts) {
//           const lines = p.split(/\n/).map((l) => l.trim());
//           for (const line of lines) {
//             if (line.startsWith("data:")) {
//               const payload = line.replace(/^data:\s*/, "");
//               try {
//                 const parsed = JSON.parse(payload);
//                 if (parsed.delta) {
//                   appendAssistant(parsed.delta, true);
//                 } else if (parsed.text) {
//                   appendAssistant(parsed.text, true);
//                 } else {
//                   appendAssistant(typeof parsed === 'string' ? parsed : JSON.stringify(parsed), true);
//                 }
//               } catch (e) {
//                 // not json — append raw
//                 appendAssistant(payload, true);
//               }
//             }
//             if (line.startsWith("event: done")) {
//               // noop
//             }
//             if (line.startsWith("event: error") || line.startsWith("event: err")) {
//               // handled via data in same event
//             }
//           }
//         }
//       }
//     } catch (err: any) {
//       appendAssistant("Error: " + (err?.message || String(err)));
//     } finally {
//       setLoading(false);
//       controllerRef.current = null;
//     }
//   };

//   return (
//     <div className="fixed bottom-6 right-6 w-[360px] z-50">
//       <div className="rounded-lg border bg-white/90 p-3 shadow-lg">
//         <div className="h-60 overflow-auto mb-2 p-2 text-sm space-y-2" style={{ background: "#fafafa" }}>
//           {messages.length === 0 && <div className="text-muted-foreground">Ask me anything...</div>}
//           {messages.map((m, i) => (
//             <div key={i} className={m.role === "user" ? "text-right text-sm" : "text-left text-sm"}>
//               <div className={`inline-block rounded px-3 py-1 ${m.role === "user" ? "bg-indigo-500 text-white" : "bg-gray-100 text-black"}`}>
//                 {m.text}
//               </div>
//             </div>
//           ))}
//         </div>
//         <div className="flex gap-2">
//           <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a question" className="flex-1 h-10 rounded-md border px-3" />
//           <button onClick={send} disabled={loading} className="h-10 px-3 rounded-md bg-indigo-500 text-white">{loading ? "..." : "Send"}</button>
//         </div>
//       </div>
//     </div>
//   );
// }
