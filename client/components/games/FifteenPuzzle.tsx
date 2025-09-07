import { useEffect, useState } from "react";

function shuffledBoard(classLevel?: number) {
  const arr = Array.from({ length: 15 }, (_, i) => i + 1).concat(null);
  // control shuffle intensity by class level: higher class -> more random swaps
  const level = Math.max(5, Math.min(10, Math.floor(classLevel || 7)));
  const swaps = 20 + (level - 5) * 12; // class5->20 swaps, class10->80 swaps
  for (let s = 0; s < swaps; s++) {
    const i = Math.floor(Math.random() * arr.length);
    const j = Math.floor(Math.random() * arr.length);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function FifteenPuzzle({ classLevel }: { classLevel?: number }) {
  const [board, setBoard] = useState<(number | null)[]>(() => shuffledBoard(classLevel));
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    // ensure not already solved
    if (isSolved(board)) setBoard(shuffledBoard(classLevel));
  }, [classLevel]);

  function isSolved(b: (number | null)[]) {
    for (let i = 0; i < 15; i++) {
      if (b[i] !== i + 1) return false;
    }
    return b[15] === null;
  }

  function clickIndex(idx: number) {
    const emptyIdx = board.indexOf(null);
    const neighbors = [emptyIdx - 1, emptyIdx + 1, emptyIdx - 4, emptyIdx + 4];
    if (neighbors.includes(idx)) {
      const copy = board.slice();
      [copy[emptyIdx], copy[idx]] = [copy[idx], copy[emptyIdx]];
      setBoard(copy);
      setMoves((m) => m + 1);
    }
  }

  function reset() {
    setBoard(shuffledBoard());
    setMoves(0);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Moves: {moves}</div>
        <div className="flex gap-2">
          <button className="btn" onClick={reset}>Shuffle</button>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 w-full max-w-[440px] sm:max-w-[520px]">
        {board.map((v, i) => (
          <button key={i} onClick={() => clickIndex(i)} className={`h-14 rounded-md ${v === null ? 'bg-transparent border border-dashed' : 'bg-gradient-to-r from-violet-400 to-indigo-500 text-white'}`}>
            {v ?? ''}
          </button>
        ))}
      </div>
      {isSolved(board) && <div className="mt-2 text-green-600 font-semibold">🎉 Solved in {moves} moves!</div>}
    </div>
  );
}
