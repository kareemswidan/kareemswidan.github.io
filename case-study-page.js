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
  const themeChoices = [...document.querySelectorAll("[data-theme-choice]")];
  const languageToggle = document.getElementById("languageToggle");

  const paintTheme = () => {
    themeChoices.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.themeChoice === root.dataset.theme)));
    // the phone's own browser bar takes the colour of the page
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
  };
  paintTheme();

  themeChoices.forEach((button) => button.addEventListener("click", function () {
    root.dataset.theme = button.dataset.themeChoice;
    try {
      localStorage.setItem("portfolioTheme", root.dataset.theme);
    } catch (error) {
      // a browser with site data blocked still gets the theme, just not the memory
    }
    paintTheme();
  }));

  // the contents list marks the section being read
  const links = [...document.querySelectorAll(".contents a")];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
  const mark = () => {
    const line = window.innerHeight * 0.35;
    const end = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    let current = end ? links.length - 1 : 0;
    if (!end) targets.forEach((target, index) => { if (target.getBoundingClientRect().top < line) current = index; });
    links.forEach((link, index) => index === current ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"));
  };
  if (links.length) {
    addEventListener("scroll", mark, { passive: true });
    mark();
  }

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
