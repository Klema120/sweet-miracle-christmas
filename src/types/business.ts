export interface Product {
  id: string
  name: string
  category: string
  description: string
  details: string
  price: number
  image: string
  ingredients?: string
  allergens?: string
  available: boolean
  packaging: string[]
  certificate?: boolean
  giftSet?: boolean
}

export interface Business {
  name: string
  logo: string
  collection: string
  headline: [string, string, string]
  description: string
  palette: Record<'red' | 'forest' | 'dark' | 'gold' | 'cream' | 'white', string>
  contacts: { phone?: string; telegram?: string; vk?: string; address?: string; hours?: string }
  legal: { title: string; url: string }[]
  categories: { id: string; name: string }[]
  products: Product[]
  promotions: string[]
  deadline: string
  timeZone: string
  delivery: {
    methods: { name: string; cost?: number; details: string }[]
    preparation: string
    preorder: string
  }
  faq: { question: string; answer: string }[]
  certificates: { values: number[]; name: string; packaging: string; description: string }
  demo: boolean
  sections: Record<'countdown' | 'certificates' | 'delivery' | 'faq' | 'three' | 'sound', boolean>
  seo: { title: string; description: string; image: string; noindex: boolean; url?: string }
}
