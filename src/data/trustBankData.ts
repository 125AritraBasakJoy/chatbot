// =============================================
// Trust Bank PLC. - Website Data
// Content extracted from tblbd.com
// =============================================

export const topBarLinks: { label: string; url: string }[] = []

export const topBarRightLinks = [
  { label: 'iBanking', url: 'https://ib.tblbd.com/', icon: 'https://www.tblbd.com/sites/default/files/web.png' },
  { label: 'A-Challan', url: 'https://ibas.finance.gov.bd/acs/general/sales#/home/dashboard', icon: 'https://www.tblbd.com/sites/default/files/A-Challan.png' },
]

export const logoUrl = 'https://www.tblbd.com/sites/default/files/tbl-logo.png'
export const footerLogoUrl = 'https://www.tblbd.com/sites/default/files/tbl-logo-footer.png'
export const TBL_ICON_URL = 'https://www.tblbd.com/sites/default/files/tbl-icon.png'

// Mega Menu Navigation
export interface MenuItem {
  label: string
  url?: string
  children?: MenuItem[]
}

export const megaMenu: MenuItem[] = []

// Hero Slider
export interface HeroSlide {
  image: string
  title: string
  text?: string
  url?: string
}

export const heroSlides: HeroSlide[] = [
  {
    image: 'https://www.tblbd.com/sites/default/files/2026-02/Visa%20Signature%20Plus%20card.jpeg',
    title: 'Visa Signature Plus credit card',
    url: 'https://www.tblbd.com/tbl-cards/visa-signature-plus-credit-card',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2024-12/Trust-Nondini_0.png',
    title: 'Trust | Nondini',
    text: 'Fulfilling the dreams of Women Entrepreneurs',
    url: '/sme-banking/trust-nondini',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2020-11/Visa-Signature-Card.png',
    title: 'Visa | Signature Credit Card',
    text: 'More Rewards. Supreme Features. Contactless. Secured',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Corporate-Banking.png',
    title: 'Welcome to Trust Bank PLC.',
    text: 'A Bank for Financial Inclusion',
    url: '/about-us',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Islamic-Banking.png',
    title: 'Trust | Islamic Banking',
    text: 'Trust Islamic for The Benefit in Here & Hereafter',
    url: '/islamic-banking',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2020-07/TBL_Seniors_0.jpg',
    title: 'Trust | Seniors Account',
    text: 'Trust Seniors account is a special product designed for the senior segment',
    url: '/retail-banking/trust-seniors',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Trust-apon-nibash-loan.png',
    title: 'Trust | Apon Nibash',
    text: 'Trust Home Loan, Shape Your Desire With Us',
    url: '/retail-banking/apon-nibash-loan',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/TBL-Credit-Cards.png',
    title: 'Trust | Credit Card',
    text: 'The Right Card Wherever You Go',
    url: '/tbl-cards',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Trade-Business.png',
    title: 'Trust | Int. Trade Finance',
    text: 'Innovative Solutions for Your International Trade Needs',
    url: '/taxonomy/term/49',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Trust-remittence.png',
    title: 'Trust | Remittance',
    text: 'Great Opportunity for Expatriate Bangladeshis',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2019-07/Corporate-Banking_0.jpg',
    title: 'Trust | Corporate Banking',
    text: 'Convenient Way of Managing Your Finances',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/2025-08/Trust%20Youth%20Ac_8x1.5_0.png',
    title: 'Trust Youth Account',
    url: 'https://www.tblbd.com/node/110',
  },
]

// Quick Features
export interface QuickFeature {
  icon: string
  title: string
  subtitle: string
  url: string
}

export const quickFeatures: QuickFeature[] = [
  {
    icon: 'https://www.tblbd.com/sites/default/files/styles/mt_icons/public/2019-04/loactions-3_0.JPG?itok=OVMKbUci',
    title: 'Find Br. and ATM',
    subtitle: "We're on The Map",
    url: 'https://eservice.tblbd.com/website/BranchList',
  },
  {
    icon: 'https://www.tblbd.com/sites/default/files/styles/mt_icons/public/2019-04/gettyimages-667017610-2048x2048.jpg?itok=2TIKK8ga',
    title: 'Call Center',
    subtitle: '16201 or 09611016201',
    url: '#',
  },
  {
    icon: 'https://www.tblbd.com/sites/default/files/styles/mt_icons/public/2019-04/calculator.JPG?itok=VMvnHvKx',
    title: "Today's Rates",
    subtitle: 'View Rates',
    url: '/rates-and-charges',
  },
  {
    icon: 'https://www.tblbd.com/sites/default/files/styles/mt_icons/public/2019-04/post-box.JPG?itok=VeNp_nhE',
    title: 'Contact Us',
    subtitle: 'When You Need Us',
    url: '/contact-us',
  },
]

// Products Carousel
export interface Product {
  image: string
  title: string
  url: string
}

export const products: Product[] = [
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/Corporate.png?itok=K5MU7h9P',
    title: 'Corporate Banking',
    url: '/taxonomy/term/50',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/international.png?itok=HAVsQhSf',
    title: 'International Banking',
    url: '/taxonomy/term/49',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/islamic.png?itok=NMoZkwGl',
    title: 'Islamic Banking',
    url: '/islamic-banking',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/home-savings.png?itok=PrqZrSFR',
    title: 'Retail Banking',
    url: '/retail-banking-products',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/SME-Banking.png?itok=Cvu1SM4n',
    title: 'SME Banking',
    url: '/sme-banking',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2019-07/cards.png?itok=lj4E2csH',
    title: 'Trust Cards',
    url: '/tbl-cards',
  },
  {
    image: 'https://www.tblbd.com/sites/default/files/styles/promotion/public/2020-09/Treasury-Management_1.png?itok=tqui7TY3',
    title: 'Treasury Management',
    url: '/Treasury-Management',
  },
]

// Bank at a Glance
export interface Stat {
  value: number
  label: string
}

export const bankStats: Stat[] = [
  { value: 1478692, label: 'HAPPY CUSTOMER' },
  { value: 126, label: 'OUR BRANCHES' },
  { value: 347, label: 'OUR ATMs' },
]

// Footer social links
export const socialLinks = [
  { icon: 'https://www.tblbd.com/sites/default/files/fb.png', url: 'https://www.facebook.com/TrustBankLtdBD', alt: 'Facebook' },
  { icon: 'https://www.tblbd.com/sites/default/files/tbl-linked-in.png', url: 'https://bd.linkedin.com/company/trustbankbd', alt: 'Linkedin' },
  { icon: 'https://www.tblbd.com/sites/default/files/youtube.png', url: 'https://www.youtube.com/@TrustBankPLC', alt: 'Youtube' },
]

export const externalLinks = [
  { icon: 'https://www.tblbd.com/sites/default/files/link/Bangladesh-Bank.png', url: 'https://www.bb.org.bd/', alt: 'Bangladesh Bank' },
  { icon: 'https://www.tblbd.com/sites/default/files/link/cse.png', url: 'https://www.cse.com.bd/', alt: 'CSE' },
  { icon: 'https://www.tblbd.com/sites/default/files/link/Dhaka-Stock-Exchange.png', url: 'http://www.dsebd.org/', alt: 'Dhaka Stock Exchange' },
  { icon: 'https://www.tblbd.com/sites/default/files/link/pssport-icon.png', url: 'http://www.passport.gov.bd/', alt: 'Passport' },
]