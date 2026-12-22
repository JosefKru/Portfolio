import { createContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export const LanguageContext = createContext();

export const LanguageContextProvider = ({ children }) => {
  const [language, setLanguage] = useState("ru");
  const isEnglish = language === "en";
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language");
    setLanguage(savedLanguage === "en" ? "en" : "ru");
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const root = document.documentElement;
    root.lang = language;
    root.classList.toggle("ru-lang", language === "ru");
    localStorage.setItem("language", language);
  }, [language, isInitialized]);

  const changeLanguage = (nextLanguage) => {
    if (!document.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLanguage(nextLanguage);
      return;
    }

    document.startViewTransition(() => {
      flushSync(() => setLanguage(nextLanguage));
    });
  };

  return (
    <LanguageContext.Provider
      value={{ language, isEnglish, changeLanguage, isInitialized }}
    >
      {children}
    </LanguageContext.Provider>
  );
};
