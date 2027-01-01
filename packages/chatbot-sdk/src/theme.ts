export type ThemeVars = Record<string, string>

/**
 * Default token set. These CSS custom properties are applied to the widget's
 * mount element, so they never leak into the host app and every instance can
 * be themed independently via `theme.vars` in initChat().
 */
export const DEFAULT_THEME: ThemeVars = {
  '--chatbot-primary': '#00793e',
  '--chatbot-primary-dark': '#006400',
  '--chatbot-accent': '#8cba00',
  '--chatbot-pale': '#c9e4c0',
  '--chatbot-dark': '#1a1a1a',
  '--chatbot-white': '#ffffff',
  '--chatbot-gray': '#f4f4f4',
  '--chatbot-danger': '#c86303',
  '--chatbot-surface': '#ffffff',
  '--chatbot-bubble-bot': '#ffffff',
  '--chatbot-text': '#1a1a1a',
  '--chatbot-text-muted': '#6b7280',
  '--chatbot-border': 'rgba(0, 0, 0, 0.12)',
  '--chatbot-radius': '12px',
  '--chatbot-window-width': '380px',
  '--chatbot-window-height': '550px',
  '--chatbot-fab-radius': '50%',
  '--chatbot-font': "'Roboto','Helvetica Neue',Arial,sans-serif",
}

export const applyTheme = (element: HTMLElement, vars?: ThemeVars) => {
  const merged: ThemeVars = { ...DEFAULT_THEME, ...(vars ?? {}) }
  for (const [key, value] of Object.entries(merged)) {
    element.style.setProperty(key, value)
  }
}
