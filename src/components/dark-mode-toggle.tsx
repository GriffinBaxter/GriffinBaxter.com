"use client";

import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { useEffect, useState } from "react";
import { setDarkMode } from "../theme";

export default function DarkModeToggle() {
  const [isDarkMode, setIsDarkMode] = useState<boolean | null>(null);

  useEffect(() => {
    // The inline theme script has already resolved the effective theme, so read
    // it back rather than guessing from the cookie or media query again.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDarkMode(document.documentElement.dataset.theme === "dark");
  }, []);

  if (isDarkMode === null) {
    // Reserve the control's footprint to avoid a layout shift after hydration.
    return <span className="block h-6 w-30" aria-hidden="true" />;
  }

  return (
    <label className="flex cursor-pointer items-center gap-2 pl-4">
      <MdOutlineLightMode size={24} aria-hidden="true" />
      <span className="inline-flex h-6 w-10 items-center rounded-full bg-white p-[3px] transition-colors has-checked:bg-base-100 has-focus-visible:ring-2 has-focus-visible:ring-white/70">
        <input
          aria-label="Dark mode"
          aria-checked={isDarkMode}
          role="switch"
          type="checkbox"
          checked={isDarkMode}
          onChange={(event) => {
            const nextMode = event.target.checked;
            setDarkMode(nextMode);
            setIsDarkMode(nextMode);
          }}
          className="peer sr-only"
        />
        <span className="block size-[18px] rounded-full bg-neutral transition-transform peer-checked:translate-x-4 peer-checked:bg-white motion-reduce:transition-none" />
      </span>
      <MdOutlineDarkMode size={24} aria-hidden="true" />
    </label>
  );
}
