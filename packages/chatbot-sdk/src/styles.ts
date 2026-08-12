import chatbotCss from './styles/chatbot.scss?inline'

let injected = false

/** Injects the widget's scoped stylesheet once, when the first widget mounts. */
export const injectStyles = () => {
  if (injected || typeof document === 'undefined') return
  const style = document.createElement('style')
  style.setAttribute('data-chatbot-sdk', '')
  style.textContent = chatbotCss
  document.head.appendChild(style)
  injected = true
}