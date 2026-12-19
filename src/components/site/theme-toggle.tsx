"use client";

import { useEffect, useState } from "react";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { setDarkMode } from "../../theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    // The inline theme script has already resolved the effective theme.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(document.documentElement.dataset.theme === "dark");
  }, []);

  if (isDark === null) {
    return (
      <span
        className="site-theme-toggle site-theme-toggle--placeholder"
        aria-hidden="true"
      />
    );
  }

  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      className="site-theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = !isDark;
        setDarkMode(next);
        setIsDark(next);
      }}
    >
      {isDark ? (
        <MdOutlineLightMode aria-hidden="true" />
      ) : (
        <MdOutlineDarkMode aria-hidden="true" />
      )}
    </button>
  );
}
