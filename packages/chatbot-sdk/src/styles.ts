import chatbotCss from './styles/chatbot.scss?inline'

let injectedHead = false

/**
 * Injects the widget's scoped stylesheet into a ShadowRoot (when Shadow DOM
 * is enabled) or once into document.head (when shadowDom: false).
 */
export const injectStyles = (target?: ShadowRoot) => {
  if (typeof document === 'undefined') return

  if (target) {
    if (target.querySelector('style[data-chatbot-sdk]')) return
    const style = document.createElement('style')
    style.setAttribute('data-chatbot-sdk', '')
    style.textContent = chatbotCss
    target.appendChild(style)
    return
  }

  if (injectedHead) return
  const style = document.createElement('style')
  style.setAttribute('data-chatbot-sdk', '')
  style.textContent = chatbotCss
  document.head.appendChild(style)
  injectedHead = true
}
