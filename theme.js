// Apply the saved theme before the page paints to prevent a color flash.
(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

  function readSavedTheme() {
    try {
      return localStorage.getItem('prait-theme');
    } catch {
      return null;
    }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const button = document.getElementById('theme-toggle');
    if (!button) return;

    const dark = theme === 'dark';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(dark));
    button.title = label;
  }

  const savedTheme = readSavedTheme();
  applyTheme(savedTheme === 'dark' || savedTheme === 'light'
    ? savedTheme
    : systemTheme.matches ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
      try {
        localStorage.setItem('prait-theme', theme);
      } catch {
        // The toggle also works when browser storage is unavailable.
      }
    });
  });

  systemTheme.addEventListener('change', event => {
    const saved = readSavedTheme();
    if (saved !== 'dark' && saved !== 'light') {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
})();
