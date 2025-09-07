import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const { t, locale, setLocale } = useI18n();
  const [lang, setLang] = useState(locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setLocale(lang);
  }, [lang, setLocale]);

  const toggleTheme = () => {
    const el = document.documentElement;
    el.classList.toggle("dark");
  };

  return (
    <div
      className={cn(
        "sticky top-0 z-40 w-full transition-all",
        scrolled ? "backdrop-blur bg-background/70 border-b" : "bg-transparent",
      )}
    >
      <div className="container mx-auto flex items-center justify-between py-3">
        <Link to="/" className="flex items-center gap-2">
          <motion.div
            initial={{ rotate: -10, scale: 0.9 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 shadow-lg"
          />
          <span className="font-extrabold tracking-tight text-lg md:text-xl bg-clip-text text-transparent bg-gradient-to-r from-violet-500 to-indigo-500">
            <p>C-8 Foundations</p>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/" className={cn("hover:text-primary transition-colors", pathname === "/" && "text-primary font-medium")}>
            {t("home")}
          </Link>
          <Link to="/dashboard" className={cn("hover:text-primary transition-colors", pathname.startsWith("/dashboard") && "text-primary font-medium")}>
            {t("dashboard")}
          </Link>
          <Link to="/lectures" className={cn("hover:text-primary transition-colors", pathname.startsWith("/lectures") && "text-primary font-medium")}>
            {t("lectures")}
          </Link>
          <Link to="/questions" className={cn("hover:text-primary transition-colors", pathname.startsWith("/questions") && "text-primary font-medium")}>
            {"Practice"}
          </Link>
          <Link to="/admin" className={cn("hover:text-primary transition-colors", pathname.startsWith("/admin") && "text-primary font-medium")}>
            {t("admin")}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
            <svg width="20" height="20" viewBox="0 0 24 24" className="text-foreground/80"><path fill="currentColor" d="M12 3a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1m0 15a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1m9-6a1 1 0 0 1-1 1h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1M5 12a1 1 0 0 1-1 1H3a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1m13.657 6.243a1 1 0 0 1-1.414 0l-.707-.707a1 1 0 0 1 1.414-1.415l.707.708a1 1 0 0 1 0 1.414M7.464 7.464a1 1 0 0 1-1.415 0l-.707-.707A1 1 0 1 1 6.757 4.64l.707.707a1 1 0 0 1 0 1.415m10.186-2.122a1 1 0 0 1 0 1.415l-.707.707a1 1 0 0 1-1.414-1.414l.707-.708a1 1 0 0 1 1.414 0M7.464 16.536a1 1 0 0 1 0 1.415l-.707.707A1 1 0 0 1 5.343 17.243l.707-.707a1 1 0 0 1 1.414 0M8 12a4 4 0 1 1 8 0a4 4 0 0 1-8 0"/></svg>
          </Button>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang("en")} className="px-2 py-1 rounded-md bg-transparent text-sm">EN</button>
            <button onClick={() => setLang("hi")} className="px-2 py-1 rounded-md bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-sm">HI</button>
          </div>
          <Button onClick={() => navigate("/dashboard")} className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow">
            {t("get_started")}
          </Button>
        </div>
      </div>
    </div>
  );
}
