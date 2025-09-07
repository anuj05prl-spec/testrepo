export type Band = "easy" | "medium" | "hard" | "boss";

export const BAND_ORDER: Band[] = ["easy", "medium", "hard", "boss"];

export function bandToIndex(b: Band) {
  return BAND_ORDER.indexOf(b);
}

export function indexToBand(i: number): Band {
  return BAND_ORDER[Math.max(0, Math.min(BAND_ORDER.length - 1, i))];
}

export function defaultCurvePosition(pos: number): Band {
  // pos is 1-based
  if (pos <= 2) return "easy";
  if (pos <= 5) return "medium";
  if (pos <= 8) return "hard";
  return "medium";
}

export const EXPECTED_SUCCESS: Record<Band, number> = {
  easy: 90,
  medium: 70,
  hard: 50,
  boss: 30,
};

export function chooseBandAdaptive(baseBand: Band, recentCorrectPct: number, recentBands: Band[]): Band {
  const iid = recentBands.length ? Math.round(recentBands.map(b => EXPECTED_SUCCESS[b]).reduce((a,c)=>a+c,0)/recentBands.length) : EXPECTED_SUCCESS[baseBand];
  const delta = recentCorrectPct - iid;
  let targetIndex = bandToIndex(baseBand);
  if (delta >= 10) targetIndex += 1;
  if (delta <= -10) targetIndex -= 1;
  // clamp to within 0..3
  targetIndex = Math.max(0, Math.min(BAND_ORDER.length - 1, targetIndex));
  return indexToBand(targetIndex);
}

export function getTimerRangeForBand(b: Band): [number, number] {
  // seconds
  switch (b) {
    case "easy": return [90, 120];
    case "medium": return [60, 90];
    case "hard": return [45, 75];
    case "boss": return [30, 60];
  }
}

export function pickTimerSeconds(b: Band) {
  const [min, max] = getTimerRangeForBand(b);
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function getDailyMix(day: number): Record<Band, number> {
  // day is 1-based in unit
  if (day <= 3) return { easy: 0.7, medium: 0.25, hard: 0.05, boss: 0 };
  if (day <= 10) return { easy: 0.3, medium: 0.5, hard: 0.2, boss: 0 };
  // Late/exam prep
  return { easy: 0.15, medium: 0.45, hard: 0.3, boss: 0.1 };
}

export function sampleBandFromMix(mix: Record<Band, number>) : Band {
  const r = Math.random();
  let acc = 0;
  for (const b of BAND_ORDER) {
    acc += mix[b] || 0;
    if (r <= acc) return b;
  }
  return "medium";
}

export function scheduleGhostReview(topic: string, questionId: string) {
  try {
    const raw = localStorage.getItem('ghostReviews') || '[]';
    const arr = JSON.parse(raw);
    arr.push({ topic, questionId, scheduledAt: Date.now() + 1000*60*60*24 }); // schedule ~24h
    localStorage.setItem('ghostReviews', JSON.stringify(arr));
  } catch (e) {
    // ignore
  }
}

export function recordWrongHistory(questionId: string) {
  try {
    const raw = localStorage.getItem('wrongHistory') || '[]';
    const arr = JSON.parse(raw);
    arr.push({ questionId, when: Date.now() });
    localStorage.setItem('wrongHistory', JSON.stringify(arr));
  } catch (e) {}
}

export function pickSpacedReviewCandidates(): string[] {
  try {
    const raw = localStorage.getItem('wrongHistory') || '[]';
    const arr = JSON.parse(raw) as {questionId:string;when:number}[];
    const cutoff = Date.now() - 1000*60*60*24*14; // 14 days
    return arr.filter(a=>a.when < cutoff).map(a=>a.questionId);
  } catch (e) { return []; }
}
