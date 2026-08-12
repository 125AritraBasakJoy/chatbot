import type { IntentId } from './types'

export interface IntentReply {
  id: IntentId
  keywords: string[]
  replies: string[]
}

export const intents: IntentReply[] = [
  {
    id: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'salam'],
    replies: [
      'Hello! 👋 Welcome to Trust Bank PLC. How can I assist you today? You can ask me about our accounts, loans, cards, or any other banking services.',
    ],
  },
  {
    id: 'aboutBank',
    keywords: [
      'tell me about the bank',
      'about the bank',
      'about trust bank',
      'tell me about trust bank',
      'what is trust bank',
      'who are you',
      'what can you do',
      'company profile',
      'bank profile',
    ],
    replies: [
      'Trust Bank PLC (TBL) is one of Bangladesh\u2019s leading private commercial banks, serving over 1.48 million customers through 126 branches and 347 ATMs nationwide. We offer retail and corporate banking, cards, SME financing, Islamic banking, and remittance services, plus digital platforms like iBanking and the Trust Money app. 🏦 How can I help you today?',
    ],
  },
  {
    id: 'account',
    keywords: ['open account', 'account opening', 'open an account', 'accounts'],
    replies: [
      'We offer various types of accounts including Savings, Current, and Fixed Deposit. You can visit any of our 126 branches with your valid NID and passport-sized photos to open an account. Would you like to know more about a specific account type?',
    ],
  },
  {
    id: 'savings',
    keywords: ['savings', 'saving account', 'savings account', 'savings scheme'],
    replies: [
      'Our Savings Account requires a minimum deposit of BDT 2,000 and offers competitive interest rates. We also have special schemes like Trust Maxmill Deposit, Lakhopati, and Trust Echo. 💰',
    ],
  },
  {
    id: 'fixedDeposit',
    keywords: ['fixed deposit', 'fdr', 'term deposit', 'deposit scheme'],
    replies: [
      'Trust Bank offers Fixed Deposit (FDR) schemes with competitive profit rates and flexible tenures, plus special products like Trust Money Double and Trust Assurance Deposit. 💵',
    ],
  },
  {
    id: 'loan',
    keywords: ['loan', 'credit', 'borrow'],
    replies: [
      'Trust Bank offers a wide range of loans including Personal Loans, Car Loans, Home Loans (Apon Nibash), and Loans Against Salary. Would you like to know more about a specific type of loan?',
    ],
  },
  {
    id: 'homeLoan',
    keywords: ['home loan', 'housing loan', 'aphon nibash', 'apon nibash', 'mortgage', 'house building'],
    replies: [
      'Our Apon Nibash home loan helps make your dream home a reality! With competitive rates and flexible terms, we offer housing loans for both residential and commercial properties. 🏠',
    ],
  },
  {
    id: 'card',
    keywords: ['credit card', 'debit card', 'cards', 'visa', 'mastercard', 'lounge'],
    replies: [
      'We offer various credit cards including Visa Platinum, Visa Gold, and Visa Signature! Our cards come with rewards, lounge access, and exclusive partner discounts. You can apply online through our digital services portal. 💳',
    ],
  },
  {
    id: 'branch',
    keywords: ['branch', 'atm', 'location', 'nearest'],
    replies: [
      'Trust Bank has 126 branches and 347 ATMs across Bangladesh. Find the nearest branch or ATM using our location finder at https://eservice.tblbd.com/website/BranchList. 🏦',
    ],
  },
  {
    id: 'contact',
    keywords: ['contact', 'phone', 'helpline', 'support', 'call center', '16201'],
    replies: [
      'You can reach our Call Center 24/7 at 16201 or 09611016201. You can also visit our Contact Us page for more information. We are always here to help! 📞',
    ],
  },
  {
    id: 'rates',
    keywords: ['rate', 'interest', 'profit rate', 'forex', 'exchange rate'],
    replies: [
      'Our current rates are available on our Rates and Charges page. Islamic banking profit rates and foreign exchange rates are also updated regularly there. Would you like to know more?',
    ],
  },
  {
    id: 'app',
    keywords: ['trust money', 'mobile app', 'app download', 'play store', 'app store'],
    replies: [
      'Trust Money is our secure mobile banking app with 50+ features and services! Download it from Google Play or the App Store. With Trust Money, you get banking at your fingertips. 📱',
    ],
  },
  {
    id: 'payroll',
    keywords: ['payroll', 'salary', 'salary account'],
    replies: [
      'Trust Payroll is designed for organizations to manage employee salary disbursement efficiently. We offer seamless payroll solutions that benefit both employers and employees. 💼',
    ],
  },
  {
    id: 'islamic',
    keywords: ['islamic', 'shariah', 'mudaraba', 'profit sharing'],
    replies: [
      'Trust Islamic Banking offers Shariah-compliant deposit and investment products including Mudaraba savings, Al-Wadiah current accounts, and Bai-Muajjal financing. 🌙',
    ],
  },
  {
    id: 'sme',
    keywords: ['sme', 'small business', 'enterprise', 'business loan', 'nondini'],
    replies: [
      'Trust Bank supports SMEs with financing like Trust Nondini for women entrepreneurs, Trust Muldhan, Trust Ekota, and cluster financing. We are committed to growing small businesses. 🏢',
    ],
  },
  {
    id: 'remittance',
    keywords: ['remittance', 'send money', 'money from abroad', 'expat'],
    replies: [
      'Trust Bank offers fast and secure remittance services for expatriate Bangladeshis through our trusted partners. Enjoy great exchange rates and doorstep delivery options. 🌍',
    ],
  },
  {
    id: 'document',
    keywords: ['document', 'upload', 'form', 'attach'],
    replies: [
      'Thanks for uploading! 📎 Our team will review your document and get back to you. For forms, you can also download what you need from our Forms & Downloads page. Is there anything else I can help with?',
    ],
  },
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'thx', 'appreciate'],
    replies: [
      "You're welcome! 😊 It's my pleasure to help. If you have any more questions, don't hesitate to ask. Have a wonderful day!",
    ],
  },
  {
    id: 'bye',
    keywords: ['bye', 'goodbye', 'see you', 'take care'],
    replies: [
      'Goodbye! 👋 Thank you for contacting Trust Bank PLC. If you need any assistance in the future, I will be here to help. Have a great day!',
    ],
  },
]

export const fallbackReplies: string[] = [
  'Thank you for your message! Our team will look into your query. Currently I can help with information about accounts, loans, cards, branches, rates, and other Trust Bank services. You can also upload a document if you need assistance with a specific form.',
]

export const botGreeting =
  'Hello! 👋 Welcome to Trust Bank PLC. I am TBL Nondini, your virtual assistant. How can I help you today? You can ask me about accounts, loans, cards, branch locations, and more. You can also upload images or documents for assistance.'

export const languageConfirm =
  "Great, I'll respond in English from now on. How can I help you today?"