export type ThemeVars = Record<string, string>

/**
 * Default token set (Trust-Bank style green). These are CSS custom properties
 * applied to the widget's mount element, so they never leak into the host app
 * and every instance can be themed independently. Override any of them via
 * `theme.vars` in initChat().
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
  '--chatbot-radius': '12px',
  '--chatbot-font': "'Roboto','Helvetica Neue',Arial,sans-serif",
}

export const applyTheme = (element: HTMLElement, vars?: ThemeVars) => {
  const merged: ThemeVars = { ...DEFAULT_THEME, ...(vars ?? {}) }
  for (const [key, value] of Object.entries(merged)) {
    element.style.setProperty(key, value)
  }
}