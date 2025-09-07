import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type Locale = "en" | "hi";

const translations: Record<Locale, Record<string, string>> = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    lectures: "Free Lectures",
    admin: "Admin",
    get_started: "Get Started",
    welcome_back: "Welcome back 👋",
    sign_in_sub: "Sign in to start playing & learning",
    your_name: "Your name",
    select_class: "Select Class",
    login_student: "Login as Student",
    login_teacher: "Login as Teacher",
    avg_score_boost: "Avg. Score Boost",
    students_active: "Students Active",
    mini_games: "Mini Games",
    progress_insights: "Progress Insights",
    leaderboard: "Leaderboard",
    free_lectures: "Free Lectures",
    ai_assistant: "AI Assistant",
    play_quiz: "Answer correctly to earn points",
    your_summary: "Your Summary",
    quick_stats: "Quick stats",
    open_chat: "Open Chat Assistant",
    games_hub: "Games Hub",
    games_hub_sub: "New interactive puzzles & mini games",
    tile_swap: "Tile Swap",
    matching_pairs: "Matching Pairs",
    word_scramble: "Word Scramble",
    study_assistant: "Study Assistant",
    drag_me: "Drag me around",
    ask_placeholder: "Ask a question...",
    send: "Send",
    features: "Features",
    faq: "FAQ",
    hero_title: "VidyaSetu Learning with a Modern, Animated UI",
    hero_subtitle: "Learn smarter with interactive quizzes, progress insights, leaderboards and a friendly study assistant. Beautiful, fast and production‑ready.",
    explore_dashboard: "Explore Dashboard",
    teacher_analytics: "Teacher Analytics",
  },
  hi: {
    home: "होम",
    dashboard: "डैशबोर्ड",
    lectures: "नि:शुल्क व्याख्यान",
    admin: "प्रशासक",
    get_started: "शुरू करें",
    welcome_back: "वापसी पर ��्वागत है 👋",
    sign_in_sub: "खेलना और सीखना शुरू करने के लिए साइन इन करें",
    your_name: "आपका नाम",
    select_class: "कक्षा चुनें",
    login_student: "छात्र के रूप में लॉगिन",
    login_teacher: "शिक्षक के रूप में लॉगिन",
    avg_score_boost: "औसत स्कोर बढ़ोतरी",
    students_active: "छात्र सक्रिय",
    mini_games: "मिनी गेम्स",
    progress_insights: "प्रगति अंतर्दृष्टि",
    leaderboard: "लीडरबोर्ड",
    free_lectures: "नि:शुल्क व्याख्यान",
    ai_assistant: "एआई सहायक",
    play_quiz: "अंक कमाने के लिए सही उत्तर दें",
    your_summary: "आपका सारांश",
    quick_stats: "त��वरित आँकड़े",
    open_chat: "चैट सहायक खोलें",
    games_hub: "गेम हब",
    games_hub_sub: "नए इंटरैक्टिव पहेली और मिनी गेम्स",
    tile_swap: "टा���ल स्वैप",
    matching_pairs: "मेल जोड़ी",
    word_scramble: "शब्द उलटना",
    study_assistant: "अध्ययन सहायक",
    drag_me: "इन्हें यहाँ खींचें",
    ask_placeholder: "कोई प्रश्न पूछें...",
    send: "भेजें",
    features: "विशेषताएँ",
    faq: "सामान्य प्रश्न",
    hero_title: "गेमिफ़ाइड लर्निंग के साथ आधुनिक एनीमेटेड UI",
    hero_subtitle: "इंटरैक्टिव क्विज़, प्रगति चार्ट, लीडरबोर्ड और एक उपयोगी अध्ययन सहायक के साथ स्मार्ट तरीके से सीखें। सुंदर, तेज़ और प्रोडक्शन-रेडी।",
    explore_dashboard: "डैशबोर्��� देखें",
    teacher_analytics: "शिक्षक विश्लेषण",
  },
};

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
} | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>(() => (localStorage.getItem("locale") as Locale) || "en");

  useEffect(() => {
    localStorage.setItem("locale", locale);
  }, [locale]);

  const t = (key: string) => {
    return translations[locale][key] ?? translations["en"][key] ?? key;
  };

  const value = useMemo(() => ({ locale, setLocale, t }), [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
