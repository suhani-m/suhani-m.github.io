// Apply the saved choice before styles paint, keeping dark as the initial theme.
(() => {
  const root = document.documentElement;
  const storageKey = 'suhani-portfolio-theme';
  let currentTheme = 'dark';
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') currentTheme = saved;
  } catch { /* Theme switching also works when storage is unavailable. */ }

  function applyTheme(theme, persist = false) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = currentTheme;
    root.style.colorScheme = currentTheme;
    const light = currentTheme === 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f6faf9' : '#080d0e');
    const button = document.querySelector('.theme-toggle');
    if (button) {
      const action = light ? 'Switch to dark mode' : 'Switch to light mode';
      button.setAttribute('aria-label', action);
      button.setAttribute('title', action);
      button.setAttribute('aria-pressed', String(light));
    }
    if (persist) {
      try { localStorage.setItem(storageKey, currentTheme); } catch { /* Keep the current page usable. */ }
    }
    document.dispatchEvent(new CustomEvent('portfolio:themechange', {detail:{theme:currentTheme}}));
  }
  applyTheme(currentTheme);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentTheme);
    document.querySelector('.theme-toggle')?.addEventListener('click', () => applyTheme(currentTheme === 'light' ? 'dark' : 'light', true));
  });
  addEventListener('storage', event => {
    if (event.key === storageKey && (event.newValue === 'light' || event.newValue === 'dark')) applyTheme(event.newValue);
  });
})();
