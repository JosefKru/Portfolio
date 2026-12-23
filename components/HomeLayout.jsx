import { motion, useReducedMotion } from "framer-motion";
import { Children, useEffect, useRef } from "react";
import { FiGrid, FiHome, FiMail, FiUser } from "react-icons/fi";
import styles from "./HomeLayout.module.scss";
import LanguageSwitcher from "./LanguageSwitcher/LanguageSwitcher";
import SocialNetworks from "./SocialNetworks";

const icons = {
  home: FiHome,
  portfolio: FiGrid,
  about: FiUser,
  contact: FiMail,
};

export function goToSection(id, behavior = "auto") {
  const section = document.getElementById(id);
  if (!section) return;
  section.parentElement.scrollTo({ top: section.offsetTop, behavior });
  if (behavior !== "instant") section.focus({ preventScroll: true });
}

function goToNeighbor(id, forward) {
  const section = document.getElementById(id);
  const next = forward
    ? section?.nextElementSibling
    : section?.previousElementSibling;
  if (next) goToSection(next.id);
}

export default function HomeLayout({
  isEnglish,
  changeLanguage,
  children,
  activeSection,
  onSectionChange,
}) {
  const initialSection = useRef(activeSection);
  const start = useRef(null);
  const sections = Children.toArray(children);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    goToSection(initialSection.current, "instant");
  }, []);

  useEffect(() => {
    function keydown(event) {
      if (
        activeSection === "portfolio" ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      if (event.key === "ArrowRight") goToNeighbor(activeSection, true);
      if (event.key === "ArrowLeft") goToNeighbor(activeSection, false);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [activeSection]);

  return (
    <div
      className={styles.app}
      data-screen={activeSection}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const style = event.currentTarget.style;
        style.setProperty(
          "--x",
          (event.clientX / window.innerWidth - 0.5) * 24 + "px",
        );
        style.setProperty(
          "--y",
          (event.clientY / window.innerHeight - 0.5) * 20 + "px",
        );
      }}
    >
      <header className={styles.bar}>
        <SocialNetworks />
        <div className={styles.language}>
          <LanguageSwitcher {...{ isEnglish, changeLanguage }} />
        </div>
      </header>
      <div className={styles.art} aria-hidden="true" />
      <div className={styles.contactArt} aria-hidden="true" />
      <main
        className={styles.viewport}
        onScroll={(event) => {
          const panel = event.currentTarget;
          const middle = panel.scrollTop + panel.clientHeight / 2;
          const current = Array.from(panel.children).find(
            (el) => el.offsetTop + el.offsetHeight > middle,
          );
          if (current) onSectionChange(current.id);
        }}
        onTouchStart={(e) => {
          start.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={(e) => {
          if (!start.current || e.target.closest("input, textarea")) return;
          const dx = e.changedTouches[0].clientX - start.current.clientX;
          const dy = e.changedTouches[0].clientY - start.current.clientY;
          if (Math.abs(dx) > Math.max(65, 2 * Math.abs(dy)))
            goToNeighbor(activeSection, dx < 0);
        }}
      >
        {children}
      </main>
      <nav
        className={styles.nav}
        aria-label={isEnglish ? "Sections" : "Разделы"}
      >
        {sections.map((section) => {
          const { id, "aria-label": label } = section.props;
          const Icon = icons[id];
          return (
            <button
              key={id}
              aria-current={activeSection === id ? "page" : undefined}
              onClick={() => goToSection(id)}
            >
              {activeSection === id && (
                <motion.span
                  className={styles.indicator}
                  layoutId="active-section"
                  transition={{
                    duration: reducedMotion ? 0 : 0.42,
                    ease: [0.22, 0.72, 0.24, 1],
                  }}
                />
              )}
              <Icon />
              {label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
