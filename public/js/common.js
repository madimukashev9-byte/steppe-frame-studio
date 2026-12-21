// R1: Mobile burger menu toggle (Owner: Nurasyl)
function initBurgerMenu() {
  const burgerBtn = document.querySelector("#burger-btn");
  const siteNav = document.querySelector("#site-nav");
  const navLinks = document.querySelectorAll("#site-nav .nav-link");

  if (!burgerBtn || !siteNav) {
    return;
  }

  burgerBtn.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    burgerBtn.classList.toggle("open", isOpen);
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      burgerBtn.classList.remove("open");
      burgerBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// R2: Dark / light theme toggle persisted in localStorage (Owner: Madi)
function updateThemeButtonLabel(themeIcon, themeText, isDark) {
  if (themeIcon) {
    themeIcon.textContent = isDark ? "☀" : "☾";
  }
  if (themeText) {
    themeText.textContent = isDark ? "Light mode" : "Dark mode";
  }
}

function initThemeSwitcher() {
  const themeBtn = document.querySelector("#theme-toggle");
  const themeIcon = document.querySelector("#theme-icon");
  const themeText = document.querySelector("#theme-text");
  const storageKey = "steppe_theme";

  const savedTheme = localStorage.getItem(storageKey);
  const startDark = savedTheme === "dark";

  if (startDark) {
    document.body.classList.add("dark-theme");
  }
  updateThemeButtonLabel(themeIcon, themeText, startDark);

  if (!themeBtn) {
    return;
  }

  themeBtn.addEventListener("click", () => {
    const isDarkNow = document.body.classList.toggle("dark-theme");
    const themeValue = isDarkNow ? "dark" : "light";

    localStorage.setItem(storageKey, themeValue);
    updateThemeButtonLabel(themeIcon, themeText, isDarkNow);
  });
}

initBurgerMenu();
initThemeSwitcher();
