import { useMemo, useState } from "react";

const WORDS_BY_LEVEL: Record<number, string[]> = {
  5: ["cat","dog","sun","ball","tree","book"],
  6: ["apple","river","school","smile","paper"],
  7: ["planet","teacher","bridge","butter"],
  8: ["science","library","picture","diamond"],
  9: ["memory","function","compound","variable"],
  10: ["algorithm","quadratic","photosynthesis","evaporation"],
};

function shuffleWord(w: string) {
  const a = w.split("");
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join("");
}

export default function WordScramble({ classLevel }: { classLevel?: number }) {
  const [index, setIndex] = useState(0);
  const level = Math.max(5, Math.min(10, Math.floor(classLevel || 7)));
  const list = WORDS_BY_LEVEL[level] || WORDS_BY_LEVEL[7];
  const word = useMemo(() => list[index % list.length], [index, list]);
  const [guess, setGuess] = useState("");
  const scrambled = useMemo(() => shuffleWord(word), [word]);
  const [status, setStatus] = useState<'idle'|'correct'|'wrong'>('idle');

  function check() {
    if (guess.trim().toLowerCase() === word.toLowerCase()) {
      setStatus('correct');
      setTimeout(() => { setIndex(i => i + 1); setGuess(''); setStatus('idle'); }, 800);
    } else {
      setStatus('wrong');
      setTimeout(() => setStatus('idle'), 700);
    }
  }

  return (
    <div className="w-full max-w-lg px-2">
      <div className="mb-2 text-lg font-semibold">Unscramble: <span className="bg-gradient-to-r from-violet-400 to-indigo-500 text-white px-2 py-1 rounded">{scrambled}</span></div>
      <div className="flex gap-2 mb-2">
        <input value={guess} onChange={(e) => setGuess(e.target.value)} className="flex-1 h-10 rounded-md border px-3" placeholder="Type the original word" aria-label="Your guess" />
        <button className="btn" onClick={check} aria-label="Check answer">Check</button>
      </div>
      {status === 'correct' && <div className="text-green-600">✅ Correct! Moving to next.</div>}
      {status === 'wrong' && <div className="text-red-600">❌ Try again</div>}
    </div>
  );
}
