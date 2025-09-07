import { useEffect, useState } from "react";

export default function Questions() {
  const [cls, setCls] = useState(10);
  const [subject, setSubject] = useState('Math');
  const [questions, setQuestions] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/questions?class=${cls}&subject=${encodeURIComponent(subject)}&limit=10`);
        if (!res.ok) {
          console.error("Failed to load questions", res.status, await res.text().catch(() => ""));
          if (!cancelled) setQuestions([]);
          return;
        }
        // parse JSON once
        const data = await res.json().catch((err) => {
          console.error("Invalid JSON from /api/questions", err);
          return [];
        });
        if (!cancelled) setQuestions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        if (!cancelled) setQuestions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cls, subject]);

  return (
    <div className="container mx-auto py-12">
      <h2 className="text-2xl font-bold mb-4">Practice Questions</h2>
      <div className="flex gap-2 mb-4">
        <select value={cls} onChange={e => setCls(parseInt(e.target.value))} className="h-10 rounded-md border px-3">
          {[10,9,8,7,6,5].map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <select value={subject} onChange={e => setSubject(e.target.value)} className="h-10 rounded-md border px-3">
          {['Math','Science','English'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={q.id} className="rounded-xl border p-4">
            <div className="text-sm text-muted-foreground">Q{idx+1} — Class {q.class} • Difficulty {q.difficulty}</div>
            <div className="mt-2 font-medium">{q.question}</div>
            {(() => {
              const choices = Array.isArray(q.choices)
                ? q.choices
                : typeof q.choices === 'string' && q.choices.trim().length > 0 && q.choices !== 'NULL'
                ? (() => { try { return JSON.parse(q.choices); } catch { return null; } })()
                : null;
              if (Array.isArray(choices)) {
                return (
                  <ul className="mt-2 list-disc list-inside">
                    {choices.map((c: string, i: number) => <li key={i}>{c}</li>)}
                  </ul>
                );
              }
              return null;
            })()}
          </div>
        ))}
      </div>
    </div>
  );
}
