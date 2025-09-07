import { useState } from "react";
import FifteenPuzzle from "./FifteenPuzzle";
import WordScramble from "./WordScramble";
import MatchingPairs from "./MatchingPairs";
import { Button } from "@/components/ui/button";

export default function GamesHub({ classLevel }: { classLevel?: number }) {
  const [game, setGame] = useState<string>("fifteen");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Button variant={game === "fifteen" ? "default" : "outline"} size="sm" onClick={() => setGame("fifteen")}>Tile Swap</Button>
        <Button variant={game === "matching" ? "default" : "outline"} size="sm" onClick={() => setGame("matching")}>Matching Pairs</Button>
        <Button variant={game === "scramble" ? "default" : "outline"} size="sm" onClick={() => setGame("scramble")}>Word Scramble</Button>
      </div>

      <div className="w-full overflow-hidden">
        <div className="max-w-full flex justify-center px-2">
          <div className="w-full max-w-[720px]">{game === "fifteen" && <FifteenPuzzle classLevel={classLevel} />}{game === "matching" && <MatchingPairs classLevel={classLevel} />}{game === "scramble" && <WordScramble classLevel={classLevel} />}</div>
        </div>
      </div>
    </div>
  );
}
