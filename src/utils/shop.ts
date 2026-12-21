import { business as b } from '../config/business'
import type { Product } from '../types/business'

export const file = (name: string) => import.meta.env.BASE_URL + name
export const money = (amount: number) =>
  new Intl.NumberFormat('ru-RU').format(amount).replace(/^(\d)(\d{3})$/, '$1 $2') + ' ₽'
export const certificates: Product[] = b.certificates.values.map((price) => ({
  id: 'gift-' + price,
  name: b.certificates.name + ' ' + money(price),
  category: 'gift',
  description: b.certificates.description,
  details: '',
  price,
  image: b.logo,
  available: true,
  packaging: [b.certificates.packaging],
  certificate: true,
}))
export const products = [...b.products, ...(b.sections.certificates ? certificates : [])]
export const valid = (p: Product) =>
  p.available && Number.isSafeInteger(p.price) && p.price > 0 && !!p.packaging.length
export const messenger = (url?: string) =>
  !b.demo && url && /^https:\/\/(t\.me|vk\.me|vk\.com)\/[a-z\d_.-]+\/?$/i.test(url) ? url : undefined
export const methods = b.delivery.methods.length
  ? b.delivery.methods
  : [{ name: 'По согласованию', details: '' }]
export const costLabel = (cost?: number) =>
  cost === undefined ? 'По согласованию' : cost === 0 ? 'Бесплатно' : money(cost)

let audio: AudioContext | undefined
export function chime(gift = false) {
  try {
    audio ??= new AudioContext()
    const ctx = audio
    void ctx.resume().catch(() => {})
    const start = ctx.currentTime
    ;(gift ? [523, 659, 784, 1047] : [784, 1047]).forEach((frequency, i) => {
      const wave = ctx.createOscillator(),
        volume = ctx.createGain(),
        t = start + i * 0.095
      wave.frequency.value = frequency
      volume.gain.setValueAtTime(0, t)
      volume.gain.linearRampToValueAtTime(0.044, t + 0.01)
      volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.65)
      wave.connect(volume).connect(ctx.destination)
      wave.start(t)
      wave.stop(t + 0.68)
    })
  } catch {
    /* The visual confirmation is sufficient without Web Audio. */
  }
}
