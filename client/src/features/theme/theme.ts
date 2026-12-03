export const THEME_STORAGE_KEY = 'helo_theme_pref';

export const initializeTheme = `
  try {
    if (localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}) === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch {}
`;
