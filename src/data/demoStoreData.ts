export interface DemoProduct {
  id: string
  name: string
  category: string
  price: number
  priceLabel: string
  badge: string
  description: string
  accent: string
  accentSecondary: string
}

export interface ThemePreset {
  id: string
  label: string
  primary: string
  primaryDark: string
  accent: string
  pale: string
}

const makeProductSvg = (label: string, c1: string, c2: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="280" fill="#0f172a"/>
    <circle cx="360" cy="70" r="120" fill="url(#g)" opacity="0.22"/>
    <circle cx="120" cy="220" r="95" fill="url(#g)" opacity="0.16"/>
    <rect x="135" y="75" width="210" height="130" rx="22" fill="url(#g)" opacity="0.92"/>
    <text x="240" y="148" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#ffffff">${label}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: 'sku-aerorun',
    name: 'AeroRun Pro Sneaker',
    category: 'Footwear',
    price: 129,
    priceLabel: '$129.00',
    badge: 'Best Seller',
    description: 'Carbon-plated knit runner engineered for daily tempo miles.',
    accent: '#6366f1',
    accentSecondary: '#10b981',
  },
  {
    id: 'sku-pulsetime',
    name: 'PulseWatch S4',
    category: 'Wearables',
    price: 249,
    priceLabel: '$249.00',
    badge: 'New Drop',
    description: 'AMOLED titanium fitness watch with 14-day battery life.',
    accent: '#0ea5e9',
    accentSecondary: '#6366f1',
  },
  {
    id: 'sku-echopod',
    name: 'EchoStudio ANC',
    category: 'Audio',
    price: 179,
    priceLabel: '$179.00',
    badge: '4.9 ★',
    description: 'Spatial wireless headphones with 42dB adaptive noise cancellation.',
    accent: '#10b981',
    accentSecondary: '#14b8a6',
  },
  {
    id: 'sku-packpro',
    name: 'Nomad Tech Pack 24L',
    category: 'Carry',
    price: 98,
    priceLabel: '$98.00',
    badge: 'Waterproof',
    description: 'Ballistic nylon commuter pack with suspended 16" laptop sleeve.',
    accent: '#f59e0b',
    accentSecondary: '#ef4444',
  },
].map((item) => ({
  ...item,
  imageUrl: makeProductSvg(item.name.split(' ')[0], item.accent, item.accentSecondary),
})) as (DemoProduct & { imageUrl: string })[]

export const PRODUCT_IMAGES: Record<string, string> = Object.fromEntries(
  DEMO_PRODUCTS.map((p) => [p.id, makeProductSvg(p.name.split(' ')[0], p.accent, p.accentSecondary)]),
)

export const SALES_METRICS = {
  lastMonthRevenue: '$48,920',
  lastMonthOrders: 612,
  avgOrderValue: '$79.93',
  growthMom: '+14.2%',
  topCategory: 'Footwear (41%)',
  conversionRate: '3.84%',
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'indigo',
    label: 'Electric Indigo',
    primary: '#6366f1',
    primaryDark: '#4338ca',
    accent: '#10b981',
    pale: '#e0e7ff',
  },
  {
    id: 'emerald',
    label: 'Emerald Mint',
    primary: '#10b981',
    primaryDark: '#047857',
    accent: '#34d399',
    pale: '#d1fae5',
  },
  {
    id: 'ocean',
    label: 'Ocean Cyan',
    primary: '#0284c7',
    primaryDark: '#0369a1',
    accent: '#38bdf8',
    pale: '#e0f2fe',
  },
  {
    id: 'amber',
    label: 'Sunset Amber',
    primary: '#ea580c',
    primaryDark: '#c2410c',
    accent: '#fbbf24',
    pale: '#ffedd5',
  },
]
