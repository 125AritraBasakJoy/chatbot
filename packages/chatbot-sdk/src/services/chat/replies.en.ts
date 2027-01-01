import type { ChatEngineRequest, ChatEngineResponse, IntentId } from './types'

export interface IntentReply {
  id: IntentId
  keywords: string[]
  replies: string[]
  handler?: (request: ChatEngineRequest) => ChatEngineResponse | Promise<ChatEngineResponse>
}

export const intents: IntentReply[] = [
  {
    id: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'salam'],
    replies: [
      'Hello! 👋 Welcome. How can I assist you today? Feel free to ask a question or pick one of the quick options below.',
    ],
  },
  {
    id: 'help',
    keywords: ['help', 'support', 'what can you do', 'how does this work', 'features'],
    replies: [
      'I can help answer your questions, guide you through products or services, and connect you with our team. Just type what you are looking for!',
    ],
  },
  {
    id: 'pricing',
    keywords: ['price', 'pricing', 'cost', 'plan', 'plans', 'rates', 'fee', 'discount'],
    replies: [
      'For detailed pricing and current offers, let me know which product or plan you are interested in and I will share the details.',
    ],
  },
  {
    id: 'order',
    keywords: ['order', 'track', 'shipping', 'delivery', 'status', 'return', 'refund'],
    replies: [
      'Need help with an order, shipping, or return? Share your order ID or question and I will point you in the right direction.',
    ],
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'phone', 'call', 'agent', 'human', 'representative'],
    replies: [
      'You can reach our support team anytime through our contact page or leave your question here and we will follow up shortly.',
    ],
  },
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'thank you', 'appreciate'],
    replies: [
      "You're welcome! 😊 Is there anything else I can help you with today?",
    ],
  },
  {
    id: 'bye',
    keywords: ['bye', 'goodbye', 'see you', 'take care'],
    replies: [
      'Goodbye! 👋 Have a great day, and feel free to reach out anytime you need help.',
    ],
  },
]

export const fallbackReplies: string[] = [
  'Thanks for your message! I am here to help. Could you share a bit more detail about what you are looking for?',
]

export const botGreeting =
  'Hello! 👋 How can I help you today? Ask me a question or choose a topic below.'

export const languageConfirm =
  'Language switched to English. How can I help you today?'
