import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import AnimatedMascot from "@/components/AnimatedMascot";

export default function Index() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [klass, setKlass] = useState("5");

  const ensureStudent = (username: string, cls: string) => {
    const key = "students";
    const raw = localStorage.getItem(key);
    const students: Record<string, { class: string; subjects: Record<string, number>; points: number }> = raw ? JSON.parse(raw) : {};
    if (!students[username]) {
      students[username] = { class: cls, subjects: {}, points: 0 };
    }
    localStorage.setItem(key, JSON.stringify(students));
    localStorage.setItem("currentUser", username);
  };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-violet-500 blur-3xl opacity-20 animate-pulse" />
        <div className="absolute -bottom-16 -right-24 h-80 w-80 rounded-full bg-indigo-500 blur-3xl opacity-20 animate-[pulse_3s_ease-in-out_infinite]" />
      </div>

      <section className="container mx-auto py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight"
          >
            {t("hero_title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 text-lg text-muted-foreground max-w-xl"
          >
            {t("hero_subtitle")}
          </motion.p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => navigate("/dashboard")} className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg">{t("explore_dashboard")}</Button>
            <Button variant="outline" onClick={() => navigate("/admin")}>{t("teacher_analytics")}</Button>
          </div>
          <div className="mt-8 flex items-center">
            <AnimatedMascot />
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
          <Card className="backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <CardHeader>
              <CardTitle>{t("welcome_back")}</CardTitle>
              <CardDescription>{t("sign_in_sub")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("your_name")}</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("your_name")} className="h-10 rounded-md border bg-background px-3" />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("select_class")}</label>
                <select value={klass} onChange={(e) => setKlass(e.target.value)} className="h-10 rounded-md border bg-background px-3">
                  {[5,6,7,8,9,10].map((c) => (
                    <option key={c} value={c}>{`Class ${c}`}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <Button className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-500" onClick={() => { if (!name.trim()) return; ensureStudent(name.trim(), klass); navigate("/dashboard"); }}>{t("login_student")}</Button>
                <Button variant="secondary" className="flex-1" onClick={() => { ensureStudent("admin", klass); localStorage.setItem("currentUser", "admin"); navigate("/admin"); }}>{t("login_teacher")}</Button>
              </div>
              <div className="mt-3 text-center">
                <Button variant="ghost" size="sm" onClick={() => navigate('/signup')}>New? Sign up</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      <Features />

    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-4">
      <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-500 to-indigo-500">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Features() {
  const { t } = useI18n();
  const items = [
    { title: t('mini_games'), desc: "Math, English, GK & Science quizzes with streaks and power‑ups.", icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20l9-5-9-5-9 5 9 5z"/><path d="M12 12l9-5-9-5-9 5 9 5z"/></svg>
    ) },
    { title: t('progress_insights'), desc: "Beautiful charts show strengths and where to improve.", icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"/><path d="M7 13l3 3 7-7"/></svg>
    ) },
    { title: t('leaderboard'), desc: "Friendly competition keeps motivation high.", icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 21V9M16 21V3M12 21v-6"/></svg>
    ) },
    { title: t('free_lectures'), desc: "Subject-wise video & audio lessons to watch or listen on the go.", icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M10 9l5 3-5 3z"/></svg>
    ) },
    { title: t('ai_assistant'), desc: "Ask questions and get instant study help.", icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20v-6m0 0V4m0 10H6m6 0h6"/></svg>
    ) },
  ];
  return (
    <section id="features" className="container mx-auto py-12 md:py-20">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((f) => (
          <motion.div key={f.title} whileHover={{ y: -6 }} className="rounded-2xl border p-5 bg-card/60 backdrop-blur">
            <div className="flex items-center gap-2 text-primary mb-2">{f.icon}<span className="font-semibold">{f.title}</span></div>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
