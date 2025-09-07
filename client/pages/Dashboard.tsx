import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import * as R from "recharts";
import { motion } from "framer-motion";
import GamesHub from "@/components/games/GamesHub";
import { defaultCurvePosition, pickTimerSeconds, chooseBandAdaptive, bandToIndex, indexToBand, scheduleGhostReview, recordWrongHistory } from "@/lib/session";
import { useI18n } from "@/lib/i18n";

// Storage helpers
type Student = { class: string; subjects: Record<string, number>; points: number };
function getStudents(): Record<string, Student> {
  try { return JSON.parse(localStorage.getItem("students") || "{}"); } catch { return {}; }
}
function saveStudents(s: Record<string, Student>) { localStorage.setItem("students", JSON.stringify(s)); }
function getCurrentUser(): string | null { return localStorage.getItem("currentUser"); }

// Questions (can be extended from Admin page)
const DEFAULT_QUESTIONS: Record<string, { q: string; options: string[]; answer: number }[]> = {
  math: [
    { q: "12 × 8 = ?", options: ["96", "82", "108"], answer: 0 },
    { q: "Square root of 81?", options: ["9", "8", "12"], answer: 0 },
  ],
  english: [
    { q: "Plural of 'child'?", options: ["childs", "children"], answer: 1 },
    { q: "Synonym of 'happy'?", options: ["sad", "joyful"], answer: 1 },
  ],
  gk: [
    { q: "How many states in India?", options: ["28", "29"], answer: 0 },
  ],
  science: [
    { q: "Red Planet?", options: ["Venus", "Mars"], answer: 1 },
    { q: "Powerhouse of the cell?", options: ["Nucleus", "Mitochondria"], answer: 1 },
  ],
};

function getQuestionsFromLocal(): typeof DEFAULT_QUESTIONS {
  try {
    const raw = localStorage.getItem("questions");
    if (!raw) return DEFAULT_QUESTIONS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_QUESTIONS, ...parsed };
  } catch {
    return DEFAULT_QUESTIONS;
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [user, setUser] = useState<string | null>(null);
  const [subject, setSubject] = useState<keyof typeof DEFAULT_QUESTIONS>("math");
  const [idx, setIdx] = useState(0);
  const [scoreFlash, setScoreFlash] = useState<string>("");
  const [fontScale, setFontScale] = useState<number>(() => Number(localStorage.getItem('fontScale') || 1));
  const [highContrast, setHighContrast] = useState<boolean>(() => localStorage.getItem('highContrast') === '1');
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => localStorage.getItem('reduceMotion') === '1');

  // questions state: initialize from local fallback, then fetch server questions
  const [questionsState, setQuestionsState] = useState<Record<string, any[]>>(() => getQuestionsFromLocal());

  useEffect(() => {
    const cu = getCurrentUser();
    if (!cu || cu === "admin") {
      navigate("/");
    } else {
      setUser(cu);
    }
  }, [navigate]);

  // apply accessibility settings to document
  useEffect(() => {
    document.documentElement.style.fontSize = `${100 * fontScale}%`;
    if (highContrast) document.documentElement.classList.add('high-contrast'); else document.documentElement.classList.remove('high-contrast');
    if (reduceMotion) document.documentElement.classList.add('reduce-motion'); else document.documentElement.classList.remove('reduce-motion');
    localStorage.setItem('fontScale', String(fontScale));
    localStorage.setItem('highContrast', highContrast ? '1' : '0');
    localStorage.setItem('reduceMotion', reduceMotion ? '1' : '0');
  }, [fontScale, highContrast, reduceMotion]);

  const students = useMemo(getStudents, [user, subject, idx]);
  const me = user ? students[user] : null;

  // Fetch questions from server for the current student's class and subject and merge into state
  useEffect(() => {
    async function fetchQ() {
      if (!me) return;
      try {
        const cls = Number(me.class);
        const res = await fetch(`/api/questions?class=${cls}&subject=${encodeURIComponent(subject)}&limit=50`);
        if (!res.ok) return; // keep fallback
        const data = await res.json();
        if (!Array.isArray(data)) return;
        const mapped = data.map((dq: any, i: number) => {
          const qtext = dq.question || dq.q || String(dq.question_text || dq.text || "");
          let options = Array.isArray(dq.choices) ? [...dq.choices] : [];
          const answerRaw = dq.answer ?? dq.correct ?? dq.answer_text ?? dq.text ?? null;

          // collect other answers from dataset to use as distractors
          const otherAnswers = data
            .map((od: any) => od.answer ?? od.correct ?? od.answer_text ?? od.text)
            .filter((a: any, idx: number) => a !== undefined && a !== null && idx !== i)
            .map((a: any) => String(a));

          // ensure we have at least one correct answer string
          const correctStr = answerRaw !== null && answerRaw !== undefined ? String(answerRaw) : "(No answer)";

          // If server provided options, ensure correct included
          if (options.length) {
            if (!options.find((o: any) => String(o).trim() === correctStr.trim())) options.push(correctStr);
          }

          // If not enough options, build distractors
          if (!options || options.length < 2) {
            const candidates = Array.from(new Set(otherAnswers.filter((a: string) => a.trim() !== correctStr.trim())));
            const chosen: string[] = [];
            // take up to 3 candidates
            for (const c of candidates) {
              if (chosen.length >= 3) break;
              chosen.push(c);
            }

            // If still not enough, try numeric nearby values
            if (chosen.length < 2) {
              const num = Number(correctStr.replace(/[^0-9.-]/g, ""));
              if (!Number.isNaN(num)) {
                let n = 1;
                while (chosen.length < 3) {
                  const cand1 = String(num + n);
                  const cand2 = String(num - n);
                  if (cand1 !== correctStr) chosen.push(cand1);
                  if (chosen.length >= 3) break;
                  if (cand2 !== correctStr) chosen.push(cand2);
                  n++;
                }
              }
            }

            // fallback generic distractors
            while (chosen.length < 2) {
              if (!chosen.includes("None of these")) chosen.push("None of these");
              else if (!chosen.includes("Both")) chosen.push("Both");
              else chosen.push("Not sure");
            }

            options = [correctStr, ...chosen.slice(0, 3)];
          }

          // normalize options to strings and dedupe while preserving order
          const seen = new Set<string>();
          options = options.map((o: any) => String(o)).filter((o: string) => { if (seen.has(o.trim())) return false; seen.add(o.trim()); return true; });

          // shuffle options
          for (let k = options.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            [options[k], options[j]] = [options[j], options[k]];
          }

          // determine answer index
          let answerIndex = Math.max(0, options.findIndex((o: any) => String(o).trim() === correctStr.trim()));

          return { id: dq.id || `${dq.class}-${dq.subject}-${Math.random().toString(36).slice(2,8)}`, q: qtext, options, answer: answerIndex };
        });
        setQuestionsState((s) => ({ ...s, [subject]: mapped }));
        setIdx(0);
      } catch (e) {
        // ignore, keep fallback
      }
    }
    fetchQ();
  }, [me, subject]);

  const subjectsData = useMemo(() => {
    if (!me) return [] as { name: string; points: number }[];
    const keys = ["math", "english", "gk", "science"] as const;
    return keys.map((k) => ({ name: k.toUpperCase(), points: me.subjects[k] || 0 }));
  }, [me]);

  const leaderboard = useMemo(() => {
    const arr = Object.entries(students).map(([name, data]) => ({ name, points: data.points, class: data.class }));
    return arr.sort((a, b) => b.points - a.points);
  }, [students]);

  const studentClassNum = me ? Number(me.class) : 10;
  const classOffset = Math.max(0, Math.min(10, studentClassNum - 5));
  const subjectList = (questionsState[subject] || []) as any[];
  const qIndex = subjectList.length ? (idx + classOffset) % subjectList.length : 0;
  const q = subjectList[qIndex] || { q: 'No question available', options: [], answer: 0 };

  // session state
  const [sessionIdx, setSessionIdx] = useState(0); // 0..9 for 10-item session
  const [sessionBands, setSessionBands] = useState<string[]>([]);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [coins, setCoins] = useState(() => Number(localStorage.getItem('coins')||0));
  const [hintsUsed, setHintsUsed] = useState(0); // reset per item
  const [timerSec, setTimerSec] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [twoWrongCounter, setTwoWrongCounter] = useState(0);

  const classLevelVal = studentClassNum;

  // assistant/chat messages lifted to parent so session logic can push messages
  const [assistantMessages, setAssistantMessages] = useState<{ from: "user" | "bot"; text: string }[]>([
    { from: "bot", text: t('study_assistant') + " — Hi! Ask me about math, science, or grammar." },
  ]);

  // initialize session bands on mount or when subject/class change
  useEffect(() => {
    const bands: string[] = [];
    for (let i = 1; i <= 10; i++) bands.push('' + defaultCurvePosition(i));
    setSessionBands(bands);
    setSessionIdx(0);
    setLives(3); setStreak(0); setHintsUsed(0); setTwoWrongCounter(0);
  }, [subject, classLevelVal]);

  // manage timer per item
  useEffect(() => {
    if (!q) return;
    // disable timers for early classes (<=6)
    if (classLevelVal <= 6) { setTimerSec(null); setTimeLeft(null); return; }
    const band = (sessionBands[sessionIdx] || defaultCurvePosition(sessionIdx+1)) as any;
    const sec = pickTimerSeconds(band as any);
    setTimerSec(sec);
    setTimeLeft(sec);
    const t = setInterval(() => setTimeLeft((s)=> s!==null && s>0 ? s-1 : s), 1000);
    return () => clearInterval(t);
  }, [sessionIdx, q, classLevelVal, sessionBands]);

  // timer expiry handling
  useEffect(() => {
    if (timeLeft === 0) {
      // treat as wrong
      handleAnswer(false);
    }
  }, [timeLeft]);

  // helper to award points with hint penalties
  function awardPoints(basePts: number) {
    let mult = 1;
    if (hintsUsed === 1) mult = 0.7; // -0.3 result cap
    if (hintsUsed >= 2) mult = 0.3; // -0.7 result cap
    return Math.round(basePts * mult);
  }

  function giveMicroReward() {
    const added = 5; // coins
    setCoins(c => { const v = c + added; localStorage.setItem('coins', String(v)); return v; });
  }

  function handleAnswer(correct: boolean) {
    if (!user) return;
    const s = getStudents();
    if (correct) {
      setStreak((st)=>st+1);
      setTwoWrongCounter(0);
      const pts = awardPoints(10);
      s[user].points += pts;
      s[user].subjects[subject] = (s[user].subjects[subject] || 0) + pts;
      // rewards at streaks
      if ((streak+1) === 3 || (streak+1) === 6 || (streak+1) === 9) {
        giveMicroReward();
      }
    } else {
      setStreak(0);
      setTwoWrongCounter((c)=>c+1);
      setLives(l => Math.max(0, l-1));
      recordWrongHistory(q?.id || `local-${subject}-${sessionIdx}`);
      if (twoWrongCounter + 1 >= 2) {
        // drop one band next item and surface worked example & an easy item
        const copy = [...sessionBands];
        const next = Math.max(0, bandToIndex(copy[sessionIdx] as any) - 1);
        copy[sessionIdx+1] = indexToBand(next);
        setSessionBands(copy);
        // schedule worked example via a simple message - for now show bot message
        setAssistantMessages((m)=>[...m, { from: 'bot', text: 'Worked example: see solution steps...' }]);
        // schedule ghost review
        scheduleGhostReview(subject, q?.id || `local-${subject}-${sessionIdx}`);
      }
    }

    saveStudents(s);

    // advance session index
    setSessionIdx(i => Math.min(9, i+1));
    setHintsUsed(0);
  }

  function requestHint() {
    setHintsUsed(h => Math.min(2, h+1));
    // show hint text
    if (hintsUsed === 0) setAssistantMessages(m => [...m, { from: 'bot', text: 'Hint 1 (concept cue): remember the key concept...' }]);
    else setAssistantMessages(m => [...m, { from: 'bot', text: 'Hint 2 (worked step): try this step-by-step...' }]);
  }

  // adaptive band selection on next item
  useEffect(() => {
    // recompute next sessionBands[sessionIdx] based on recent success and last3 bands
    if (sessionIdx === 0) return;
    const last3 = [] as string[];
    for (let k = Math.max(0, sessionIdx-3); k < sessionIdx; k++) last3.push(sessionBands[k] || defaultCurvePosition(k+1));
    const last3ResultsRaw = assistantMessages.slice(-3).map(m => m.from==='user' ? 1 : 0); // rough
    const recentCorrectPct = last3ResultsRaw.length ? Math.round((last3ResultsRaw.reduce((a,c)=>a+c,0)/last3ResultsRaw.length)*100) : 100;
    const baseBand = defaultCurvePosition(sessionIdx+1);
    const adjusted = chooseBandAdaptive(baseBand as any, recentCorrectPct, last3 as any);
    const copy = [...sessionBands];
    copy[sessionIdx] = adjusted;
    setSessionBands(copy);
  }, [sessionIdx]);

  // boss gating: if last 3 items are hard/boss, enforce boss rules at sessionIdx
  useEffect(() => {
    const last3bands = [] as string[];
    for (let k = Math.max(0, sessionIdx-3); k < sessionIdx; k++) last3bands.push(sessionBands[k] || defaultCurvePosition(k+1));
    if (last3bands.length === 3 && last3bands.every(b => b === 'hard' || b === 'boss')) {
      // mark next as boss
      const copy = [...sessionBands];
      copy[sessionIdx] = 'boss';
      setSessionBands(copy);
    }
  }, [sessionIdx, sessionBands]);

  // pass class into GamesHub
  const classLevel = classLevelVal;

  const answer = (i: number) => {
    if (!user) return;
    const s = getStudents();
    const correct = i === q.answer;
    const points = correct ? 10 : 0;
    s[user].points += points;
    s[user].subjects[subject] = (s[user].subjects[subject] || 0) + points;
    saveStudents(s);
    setIdx((v) => v + 1);
    setScoreFlash(correct ? "+10" : "");
    setTimeout(() => setScoreFlash(""), 800);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('welcome_back')}{user ? `, ${user}` : ""}</h1>
          <p className="text-muted-foreground">{t('mini_games')}, {t('progress_insights').toLowerCase()}.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Class {me?.class ?? "-"}</Badge>
          <Button variant="outline" onClick={() => { localStorage.removeItem("currentUser"); navigate("/"); }}>Logout</Button>
        </div>
      </div>

      <div className="mt-6">
        <div className="mt-4 flex items-center gap-3 flex-wrap">
          <label className="text-sm font-medium">Accessibility:</label>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))} aria-label="Decrease font size">A-</Button>
            <Button size="sm" variant="outline" onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(2)))} aria-label="Increase font size">A+</Button>
            <Button size="sm" variant={highContrast ? "default" : "outline"} onClick={() => setHighContrast((v) => !v)} aria-pressed={highContrast} aria-label="Toggle high contrast">Contrast</Button>
            <Button size="sm" variant={reduceMotion ? "default" : "outline"} onClick={() => setReduceMotion((v) => !v)} aria-pressed={reduceMotion} aria-label="Reduce motion">Reduce Motion</Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle>Mini Quiz — {subject.toUpperCase()}</CardTitle>
                <CardDescription>{t('play_quiz')}</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["math","english","gk","science"] as const).map((s) => (
                  <Button key={s} size="sm" variant={subject === s ? "default" : "outline"} onClick={() => { setSubject(s); setIdx(0); }}>
                    {s.toUpperCase()}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <motion.div initial={reduceMotion ? {} : { opacity: 0, y: 6 }} animate={reduceMotion ? {} : { opacity: 1, y: 0 }} className="space-y-4">
                <div className="text-lg font-medium">{q.q}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, i) => (
                    <Button key={opt} variant="secondary" className="justify-start h-12 w-full min-w-0" onClick={() => answer(i)} aria-label={`Answer option ${i+1}`}>
                      {opt}
                    </Button>
                  ))}
                </div>
                {scoreFlash && (
                  <motion.div aria-live="polite" initial={reduceMotion ? {} : { scale: 0.9, opacity: 0 }} animate={reduceMotion ? {} : { scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="text-green-600 font-bold">
                    {scoreFlash}
                  </motion.div>
                )}
              </motion.div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your Summary</CardTitle>
              <CardDescription>Quick stats</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-baseline gap-2"><span className="text-3xl font-bold">{me?.points ?? 0}</span><span className="text-muted-foreground">pts</span></div>
              <div className="text-sm text-muted-foreground">Rank: {Math.max(leaderboard.findIndex((l) => l.name === user) + 1, 1)} / {leaderboard.length || 1}</div>
              <Button variant="outline" onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}>Open Chat Assistant</Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Games Hub</CardTitle>
            <CardDescription>New interactive puzzles & mini games</CardDescription>
          </CardHeader>
          <CardContent>
            <GamesHub classLevel={classLevel} />
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Progress by Subject</CardTitle>
            <CardDescription>Total points earned</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ points: { label: "Points", color: "hsl(var(--primary))" } }}
              className="w-full h-[320px]"
            >
              <R.BarChart data={subjectsData}>
                <R.CartesianGrid strokeDasharray="3 3" />
                <R.XAxis dataKey="name" tickLine={false} axisLine={false} />
                <R.YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <R.Bar dataKey="points" fill="var(--color-points)" radius={8} />
              </R.BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leaderboard</CardTitle>
            <CardDescription>Top students</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {leaderboard.slice(0, 6).map((s, i) => (
                <li key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center text-sm font-semibold">{i+1}</span>
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">Class {s.class}</div>
                    </div>
                  </div>
                  <Badge variant="secondary">{s.points} pts</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <ChatbotPanel assistantMessages={assistantMessages} setAssistantMessages={setAssistantMessages} />
    </div>
  );
}

function ChatbotPanel({ assistantMessages, setAssistantMessages }: { assistantMessages: { from: "user" | "bot"; text: string }[]; setAssistantMessages: React.Dispatch<React.SetStateAction<{ from: "user" | "bot"; text: string }[]>> }) {
  const { t } = useI18n();
  const messages = assistantMessages;
  const setMessages = setAssistantMessages;
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const appendBot = (chunk: string, replaceLast = false) => {
    setMessages((m) => {
      if (replaceLast) {
        const copy = [...m];
        const last = copy[copy.length - 1];
        if (last && last.from === "bot") {
          copy[copy.length - 1] = { from: "bot", text: last.text + chunk };
          return copy;
        }
      }
      return [...m, { from: "bot", text: chunk }];
    });
  };

  const send = async () => {
    const tmsg = text.trim();
    if (!tmsg) return;
    // push user message
    setMessages((m) => [...m, { from: "user", text: tmsg }]);
    setText("");
    setLoading(true);
    controllerRef.current = new AbortController();

    try {
      const res = await fetch("/api/chat-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: tmsg }),
        signal: controllerRef.current.signal,
      });

      if (!res.ok || !res.body) {
        const txt = await res.text();
        setMessages((m) => [...m, { from: "bot", text: "Error: " + txt }]);
        setLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let partial = "";
      // create initial bot message placeholder
      setMessages((m) => [...m, { from: "bot", text: "" }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        partial += chunk;
        const parts = partial.split(/\n\n/);
        partial = parts.pop() || "";
        for (const p of parts) {
          const lines = p.split(/\n/).map((l) => l.trim());
          for (const line of lines) {
            if (line.startsWith("data:")) {
              const payload = line.replace(/^data:\s*/, "");
              try {
                const parsed = JSON.parse(payload);
                if (parsed.delta) appendBot(parsed.delta, true);
                else if (parsed.text) appendBot(parsed.text, true);
                else appendBot(typeof parsed === 'string' ? parsed : JSON.stringify(parsed), true);
              } catch (e) {
                appendBot(payload, true);
              }
            }
          }
        }
      }
    } catch (err: any) {
      setMessages((m) => [...m, { from: "bot", text: "Error: " + (err?.message || String(err)) }]);
    } finally {
      setLoading(false);
      controllerRef.current = null;
    }
  };

  // draggable state
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const posRef = useRef(pos);

  // update pos ref whenever state changes
  const setPosAndRef = (p: { x: number; y: number }) => {
    posRef.current = p;
    setPos(p);
  };

  useEffect(() => {
    // load saved position once on mount
    try {
      const raw = localStorage.getItem("assistantPos");
      if (raw) {
        const parsed = JSON.parse(raw);
        setPosAndRef(parsed);
      } else {
        const defaultX = window.innerWidth - 280 - 20;
        const defaultY = window.innerHeight - 240 - 20;
        setPosAndRef({ x: defaultX, y: defaultY });
      }
    } catch {
      // ignore
    }

    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!dragging.current) return;
      const clientX = (e as TouchEvent).touches ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = (e as TouchEvent).touches ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;
      const dx = clientX - start.current.x;
      const dy = clientY - start.current.y;
      const nx = Math.max(8, Math.min(window.innerWidth - 120, start.current.origX + dx));
      const ny = Math.max(8, Math.min(window.innerHeight - 80, start.current.origY + dy));
      setPosAndRef({ x: nx, y: ny });
    };

    const onUp = () => {
      if (dragging.current) {
        dragging.current = false;
        // save latest position
        localStorage.setItem("assistantPos", JSON.stringify(posRef.current));
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove as any, { passive: false });
    window.addEventListener("touchend", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove as any);
      window.removeEventListener("touchend", onUp);
    };
    // run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDown = (e: React.MouseEvent | React.TouchEvent) => {
    dragging.current = true;
    const clientX = (e as React.TouchEvent).touches ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = (e as React.TouchEvent).touches ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    start.current = { x: clientX, y: clientY, origX: posRef.current.x, origY: posRef.current.y };
  };

  const style: React.CSSProperties = { position: 'fixed', left: pos.x, top: pos.y, zIndex: 60, width: 260 };

  return (
    <div ref={panelRef} style={style}>
      <Card className="shadow-xl">
        <div className="cursor-grab" onMouseDown={onDown} onTouchStart={onDown} style={{ padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="font-medium">{t('study_assistant')}</div>
            <div className="text-xs text-muted-foreground">{t('drag_me')}</div>
          </div>
          <div style={{ fontSize: 12 }} className="text-muted-foreground">☰</div>
        </div>
        <CardContent>
          <div className="h-44 rounded-md border p-2 overflow-y-auto bg-background/60 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className={m.from === 'user' ? 'text-right' : ''}>
                <span className={m.from === 'user' ? 'inline-block rounded-lg bg-primary text-primary-foreground px-2 py-1' : 'inline-block rounded-lg bg-muted px-2 py-1'}>
                  {m.text}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={t('ask_placeholder')} className="h-9 flex-1 rounded-md border bg-background px-2 text-sm" />
            <Button size="sm" onClick={send}>{t('send')}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
