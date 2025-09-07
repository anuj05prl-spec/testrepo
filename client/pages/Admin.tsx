import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import * as R from "recharts";

// Types & storage
 type Student = { class: string; subjects: Record<string, number>; points: number };
 function getStudents(): Record<string, Student> { try { return JSON.parse(localStorage.getItem("students") || "{}"); } catch { return {}; } }
 function saveQuestions(q: Record<string, any>) { localStorage.setItem("questions", JSON.stringify(q)); }
 function getQuestions(): Record<string, { q: string; options: string[]; answer: number }[]> {
  try { return JSON.parse(localStorage.getItem("questions") || "{}"); } catch { return {}; }
 }

export default function Admin() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const cu = localStorage.getItem("currentUser");
    if (cu !== "admin") navigate("/");
  }, [navigate]);

  const students = useMemo(getStudents, []);
  const leaderboard = useMemo(() => {
    const arr = Object.entries(students).map(([name, data]) => ({ name, points: data.points, class: data.class }));
    return arr.sort((a, b) => b.points - a.points);
  }, [students]);

  const classAverages = useMemo(() => {
    const buckets: Record<string, number[]> = {};
    Object.values(students).forEach((s) => {
      const key = s.class;
      const value = filter === 'all' ? s.points : (s.subjects[filter] || 0);
      buckets[key] = buckets[key] ? [...buckets[key], value] : [value];
    });
    return Object.entries(buckets).map(([klass, arr]) => ({ klass: `Class ${klass}`, avg: Math.round(arr.reduce((a,b)=>a+b,0) / Math.max(arr.length,1)) }));
  }, [students, filter]);

  const top5 = leaderboard.slice(0, 5).map((s) => ({ name: s.name, points: filter==='all' ? s.points : (students[s.name]?.subjects[filter] || 0) }));

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Monitor progress and manage content</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={filter} onChange={(e)=>setFilter(e.target.value)} className="h-10 rounded-md border bg-background px-3">
            <option value="all">All Subjects</option>
            <option value="math">Math</option>
            <option value="english">English</option>
            <option value="gk">GK</option>
            <option value="science">Science</option>
          </select>
          <Button variant="outline" onClick={() => { localStorage.removeItem('currentUser'); navigate('/'); }}>Logout</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Class Average Performance</CardTitle>
            <CardDescription>{filter === 'all' ? 'All subjects' : filter.toUpperCase()}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer className="w-full h-[320px]" config={{ avg: { label: 'Average', color: 'hsl(var(--primary))' } }}>
              <R.LineChart data={classAverages}>
                <R.CartesianGrid strokeDasharray="3 3" />
                <R.XAxis dataKey="klass" tickLine={false} axisLine={false} />
                <R.YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <R.Line type="monotone" dataKey="avg" stroke="var(--color-avg)" strokeWidth={3} dot={{ r: 4 }} />
              </R.LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Students</CardTitle>
            <CardDescription>{filter === 'all' ? 'Overall points' : `${filter.toUpperCase()} points`}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer className="w-full h-[320px]" config={{ points: { label: 'Points', color: 'hsl(var(--primary))' } }}>
              <R.PieChart>
                <R.Pie data={top5} dataKey="points" nameKey="name" innerRadius={60} outerRadius={110} fill="var(--color-points)" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
              </R.PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>All Students</CardTitle>
            <CardDescription>Current records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(students).map(([name, data]) => (
                <div key={name} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{name}</div>
                    <div className="text-xs text-muted-foreground">Class {data.class}</div>
                  </div>
                  <Badge variant="secondary">{data.points} pts</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <QuestionManager />
      </div>
    </div>
  );
}

function QuestionManager() {
  const [subject, setSubject] = useState("math");
  const [q, setQ] = useState("");
  const [opts, setOpts] = useState("");
  const [ans, setAns] = useState(0);

  const add = () => {
    const options = opts.split(",").map((s) => s.trim()).filter(Boolean);
    if (!q || options.length < 2) return;
    const current = getQuestions();
    const list = current[subject] || [];
    list.push({ q, options, answer: Math.min(Math.max(ans, 0), options.length - 1) });
    saveQuestions({ ...current, [subject]: list });
    setQ(""); setOpts(""); setAns(0);
    alert(`Question added to ${subject}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Question</CardTitle>
        <CardDescription>Extend quizzes instantly</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Subject</label>
          <select value={subject} onChange={(e)=>setSubject(e.target.value)} className="h-10 rounded-md border bg-background px-3">
            <option value="math">Math</option>
            <option value="english">English</option>
            <option value="gk">GK</option>
            <option value="science">Science</option>
          </select>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Question</label>
          <input value={q} onChange={(e)=>setQ(e.target.value)} className="h-10 rounded-md border bg-background px-3" placeholder="Enter question" />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Options (comma separated)</label>
          <input value={opts} onChange={(e)=>setOpts(e.target.value)} className="h-10 rounded-md border bg-background px-3" placeholder="Option A, Option B, ..." />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Correct option index (0-based)</label>
          <input type="number" value={ans} onChange={(e)=>setAns(Number(e.target.value))} className="h-10 rounded-md border bg-background px-3" />
        </div>
        <div className="pt-2">
          <Button onClick={add} className="w-full">Add Question</Button>
        </div>
      </CardContent>
    </Card>
  );
}
