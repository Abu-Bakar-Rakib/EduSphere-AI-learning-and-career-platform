// src/theme.js
export const applyTheme = (theme) => {
  const isDark = theme === "dark";
  if (isDark) {
    document.body.classList.add("dark");
    document.documentElement.classList.add("dark");
    document.body.classList.remove("light");
    document.documentElement.classList.remove("light");
    document.documentElement.style.colorScheme = "dark";
    document.documentElement.setAttribute("data-theme", "dark");
    document.body.setAttribute("data-theme", "dark");
  } else {
    document.body.classList.remove("dark");
    document.documentElement.classList.remove("dark");
    document.body.classList.add("light");
    document.documentElement.classList.add("light");
    document.documentElement.style.colorScheme = "light";
    document.documentElement.setAttribute("data-theme", "light");
    document.body.setAttribute("data-theme", "light");
  }

  localStorage.setItem("theme", theme);
};

export const initTheme = () => {
  const urlParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const themeParam = urlParams ? urlParams.get("theme") : null;
  const savedTheme = themeParam || localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);
};
