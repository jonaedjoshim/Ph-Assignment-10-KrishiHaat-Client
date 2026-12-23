"use client";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

export function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="rounded-full px-2.5 text-xs font-semibold tracking-wide"
      aria-label={lang === "bn" ? "Switch to English" : "বাংলায় স্যুইচ করুন"}
      onClick={toggleLang}
    >
      {lang === "bn" ? "EN" : "বাংলা"}
    </Button>
  );
}
