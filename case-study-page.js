// Runtime for a rendered case study.
//
// The page arrives complete from scripts/build.mjs, and each language is its own
// URL, so nothing here rebuilds the document — case-study.js (48KB of study data
// and the renderer) is a build-time module now and is no longer shipped to the
// browser. All that is left is the two controls in the header.
//
// The theme itself is set by a small inline script in <head>, before first
// paint: the body used to be empty until JavaScript filled it, so there was
// nothing to flash. Now that the page is server-rendered, applying the stored
// theme from here would show a dark-mode reader a white page first.

(function () {
  const root = document.documentElement;
  const language = root.lang === "ar" ? "ar" : "en";
  const words = {
    en: { dark: "Dark", light: "Light", toDark: "Switch to dark mode", toLight: "Switch to light mode" },
    ar: { dark: "داكن", light: "فاتح", toDark: "التبديل إلى الوضع الداكن", toLight: "التبديل إلى الوضع الفاتح" }
  }[language];

  const themeToggle = document.getElementById("themeToggle");
  const languageToggle = document.getElementById("languageToggle");

  const paintTheme = () => {
    const dark = root.dataset.theme === "dark";
    if (!themeToggle) return;
    themeToggle.textContent = dark ? words.light : words.dark;
    themeToggle.setAttribute("aria-label", dark ? words.toLight : words.toDark);
    themeToggle.setAttribute("aria-pressed", String(dark));
  };
  paintTheme();

  themeToggle?.addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("portfolioTheme", root.dataset.theme);
    } catch (error) {
      // a browser with site data blocked still gets the toggle, just not the memory
    }
    paintTheme();
  });

  languageToggle?.addEventListener("click", function () {
    const target = root.dataset.alt;
    if (!target) return;
    try {
      localStorage.setItem("portfolioLanguage", language === "en" ? "ar" : "en");
    } catch (error) {
      /* not fatal */
    }
    // A directory URL only resolves to its index over http(s); opening the repo
    // from disk needs the file named.
    window.location.href = window.location.protocol === "file:" ? target + "index.html" : target;
  });
})();
