import { useEffect, useState } from "react";

const DEFAULT_SYMBOLS = ["🍎","🍌","🍐","🍇","🍓","🍊","🍉","🍒","🥝","🥭","🍍","🥥"];

export default function MatchingPairs({ classLevel }: { classLevel?: number }) {
  const [cards, setCards] = useState<string[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);
  const [matched, setMatched] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const level = Math.max(5, Math.min(10, Math.floor(classLevel || 7)));
    const pairs = Math.min(6, Math.max(2, 2 + Math.floor((level - 5) * 0.8))); // 5->2 pairs, 10->6 pairs
    const symbols = DEFAULT_SYMBOLS.slice(0, pairs);
    const arr = symbols.concat(symbols).sort(() => Math.random() - 0.5);
    setCards(arr);
    setMatched({});
    setFirst(null); setSecond(null);
  }, [classLevel]);

  function flip(i: number) {
    if (matched[i]) return;
    if (first === null) setFirst(i);
    else if (second === null && i !== first) setSecond(i);
  }

  useEffect(() => {
    if (first !== null && second !== null) {
      if (cards[first] === cards[second]) {
        setMatched((m) => ({ ...m, [first]: true, [second]: true }));
        setFirst(null); setSecond(null);
      } else {
        const t = setTimeout(() => { setFirst(null); setSecond(null); }, 700);
        return () => clearTimeout(t);
      }
    }
  }, [first, second, cards]);

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 max-w-[440px] sm:max-w-[520px]">
        {cards.map((s, i) => (
          <button key={i} onClick={() => flip(i)} className={`h-14 rounded-md ${matched[i] || i===first || i===second ? 'bg-gradient-to-r from-amber-300 to-amber-500' : 'bg-gray-100'}`}>
            {matched[i] || i===first || i===second ? s : '❓'}
          </button>
        ))}
      </div>
      <div className="mt-2 text-sm text-muted-foreground">Find all matching pairs!</div>
    </div>
  );
}
