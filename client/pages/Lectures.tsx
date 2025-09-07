import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useI18n } from "@/lib/i18n";

type Lecture = { id: string; subject: string; title: string; type: "video" | "audio"; src: string; duration?: string; thumbnail?: string };

const SAMPLE: Lecture[] = [
  { id: "v1", subject: "math", title: "Multiplication Tricks", type: "video", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", duration: "6:12" },
  { id: "v2", subject: "science", title: "Photosynthesis Explained", type: "video", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", duration: "8:03" },
  { id: "a1", subject: "english", title: "Grammar Basics - Nouns", type: "audio", src: "https://interactive-examples.mdn.mozilla.net/media/examples/t-rex-roar.mp3", duration: "3:20" },
  { id: "a2", subject: "gk", title: "Indian States Overview", type: "audio", src: "https://interactive-examples.mdn.mozilla.net/media/examples/t-rex-roar.mp3", duration: "4:10" },
];

export default function Lectures() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [subject, setSubject] = useState<string>("all");
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [playing, setPlaying] = useState<Lecture | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("lectures");
    if (stored) setLectures(JSON.parse(stored));
    else setLectures(SAMPLE);
  }, []);

  const subjects = useMemo(() => ["all", ...Array.from(new Set(lectures.map((l) => l.subject)))], [lectures]);
  const filtered = lectures.filter((l) => subject === "all" ? true : l.subject === subject);

  const openPlayer = (l: Lecture) => setPlaying(l);
  const closePlayer = () => setPlaying(null);

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('free_lectures')}</h1>
          <p className="text-muted-foreground">{t('free_lectures')}</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="h-10 rounded-md border bg-background px-3">
            {subjects.map((s) => <option key={s} value={s}>{s === 'all' ? (t('free_lectures')) : s.toUpperCase()}</option>)}
          </select>
          <Button variant="outline" onClick={() => navigate('/dashboard')}>{t('dashboard')}</Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {filtered.map((l) => (
          <Card key={l.id} className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-sm font-semibold">{l.title}</span>
                <span className="text-xs text-muted-foreground">{l.duration}</span>
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">Subject: {l.subject.toUpperCase()}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-36 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center">
                  {l.type === 'video' ? (
                    <video src={l.src} className="h-full w-full object-cover" muted loop playsInline />
                  ) : (
                    <div className="text-muted-foreground">Audio lecture</div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={() => openPlayer(l)} className="flex-1">Play</Button>
                  <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(l.src); alert('Link copied'); }}>Share</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {playing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-3xl bg-card rounded-lg overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b">
              <div>
                <div className="font-bold">{playing.title}</div>
                <div className="text-xs text-muted-foreground">{playing.subject.toUpperCase()}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={closePlayer}>Close</Button>
              </div>
            </div>
            <div className="p-4 bg-black">
              {playing.type === 'video' ? (
                <video src={playing.src} controls className="w-full h-[480px] bg-black" />
              ) : (
                <audio src={playing.src} controls className="w-full" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
