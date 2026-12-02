"use client";

import { setDarkMode } from "./theme-controller";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { useEffect, useState } from "react";

interface Props {
  isDarkModeCookie?: string;
}

export default function DarkModeToggle({ isDarkModeCookie }: Props) {
  const [isDarkMode, setIsDarkMode] = useState<string | undefined>(
    isDarkModeCookie,
  );

  useEffect(() => {
    if (isDarkMode === undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsDarkMode(
        window.matchMedia("(prefers-color-scheme: dark)").matches.toString(),
      );
    }
  }, [isDarkMode]);

  return isDarkMode === undefined ? (
    <></>
  ) : (
    <label
      htmlFor="dark-mode-toggle"
      className="flex cursor-pointer items-center gap-2 pl-4"
    >
      <MdOutlineLightMode size={24} />
      <span className="inline-flex h-6 w-10 items-center rounded-full bg-white p-[3px] transition-colors has-checked:bg-base-100 has-focus-visible:ring-2 has-focus-visible:ring-white/70">
        <input
          id="dark-mode-toggle"
          aria-label="Dark Mode Toggle"
          type="checkbox"
          defaultChecked={isDarkMode === "true"}
          onChange={(event) => {
            if (event.target.checked) {
              setDarkMode(true);
            } else {
              setDarkMode(false);
            }
          }}
          className="peer sr-only"
        />
        <span className="block size-[18px] rounded-full bg-neutral transition-transform peer-checked:translate-x-4 peer-checked:bg-white" />
      </span>
      <MdOutlineDarkMode size={24} />
    </label>
  );
}
