export const THEME_COOKIE = "isDarkMode";

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * Runs before the first paint so the saved theme is applied without a flash.
 * Falls back to the operating system preference when no choice is saved.
 */
export const themeInitScript = `(function(){try{var match=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(true|false)/);var isDark=match?match[1]==="true":window.matchMedia("(prefers-color-scheme: dark)").matches;var root=document.documentElement;root.dataset.theme=isDark?"dark":"light";root.style.colorScheme=isDark?"dark":"light";}catch(error){}})();`;

export const setDarkMode = (isDarkMode: boolean) => {
  document.cookie = `${THEME_COOKIE}=${isDarkMode.toString()}; path=/; max-age=${ONE_YEAR_IN_SECONDS.toString()}; SameSite=Lax`;

  const root = document.documentElement;
  root.dataset.theme = isDarkMode ? "dark" : "light";
  root.style.colorScheme = isDarkMode ? "dark" : "light";
};
