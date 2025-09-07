import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t mt-16">
      <div className="container mx-auto py-10 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} <span className="font-semibold">C-8 Foundations.</span> All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a href="#features" className="hover:text-foreground">{t('features')}</a>
          <a href="#faq" className="hover:text-foreground">{t('faq')}</a>
          <a href="/" className="hover:text-foreground">{t('home')}</a>
        </div>
      </div>
    </footer>
  );
}
