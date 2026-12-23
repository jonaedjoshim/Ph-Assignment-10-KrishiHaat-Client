"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { COPY, type Lang } from "@/lib/i18n-copy";

const LANG_COOKIE = "kh-lang";

type LanguageContextValue = {
  lang: Lang;
  copy: (typeof COPY)["en"];
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  copy: COPY.en,
  setLang: () => {},
  toggleLang: () => {},
});

function readLangFromCookie(): Lang {
  if (typeof document === "undefined") return "en";
  const match = document.cookie.match(new RegExp(`${LANG_COOKIE}=(en|bn)`));
  return match?.[1] === "bn" ? "bn" : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    setLangState(readLangFromCookie());
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      try {
        localStorage.setItem(LANG_COOKIE, next);
      } catch {
        // storage unavailable; cookie still persists the choice
      }
      document.documentElement.lang = next === "bn" ? "bn" : "en";
      // Re-render server components (home/batches) with the new cookie.
      router.refresh();
    },
    [router],
  );

  const toggleLang = useCallback(() => {
    setLang(lang === "bn" ? "en" : "bn");
  }, [lang, setLang]);

  return (
    <LanguageContext.Provider
      value={{ lang, copy: COPY[lang], setLang, toggleLang }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
