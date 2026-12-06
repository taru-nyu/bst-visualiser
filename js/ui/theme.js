/**
 * Theme & Reduced Motion Manager.
 * Toggles dark/light modes and persists user preference in localStorage.
 */

const THEME_STORAGE_KEY = 'bst_visualizer_theme';

export function initTheme(toggleButtonElement = null) {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

  applyTheme(initialTheme);

  if (toggleButtonElement) {
    updateButtonIcon(toggleButtonElement, initialTheme);
    toggleButtonElement.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
      updateButtonIcon(toggleButtonElement, newTheme);
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

function updateButtonIcon(button, theme) {
  if (theme === 'dark') {
    button.innerHTML = '☀️ <span class="sr-only">Switch to Light Theme</span>';
    button.title = 'Switch to Light Theme';
  } else {
    button.innerHTML = '🌙 <span class="sr-only">Switch to Dark Theme</span>';
    button.title = 'Switch to Dark Theme';
  }
}
