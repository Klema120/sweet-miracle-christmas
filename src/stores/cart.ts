import { useEffect, useState } from 'react'
import { business as b } from '../config/business'
import type { Product } from '../types/business'
import { products, valid, money, costLabel, methods } from '../utils/shop'

export interface Line {
  key: string
  product: Product
  qty: number
  pack: string
  message: string
}
export type AddItem = (product: Product, qty?: number, pack?: string, message?: string) => void
const storage = 'christmas-cart-v1:' + b.name
const limit = 99

function restore(): Line[] {
  try {
    const raw = JSON.parse(localStorage.getItem(storage) ?? '[]')
    if (!Array.isArray(raw)) return []
    const messages = JSON.parse(sessionStorage.getItem(storage) ?? '{}')
    return raw.flatMap((row) => {
      const product = products.find((p) => p.id === row?.id)
      if (
        !product ||
        !valid(product) ||
        !Number.isInteger(row.qty) ||
        row.qty < 1 ||
        row.qty > limit ||
        typeof row.key !== 'string' ||
        !product.packaging.includes(row.pack)
      )
        return []
      const text = messages?.[row.key]
      return [
        {
          key: row.key,
          product,
          qty: row.qty,
          pack: row.pack,
          message: typeof text === 'string' ? text.slice(0, 180) : '',
        },
      ]
    })
  } catch {
    return []
  }
}

export function useCart() {
  const [lines, set] = useState(restore)
  const [delivery, choose] = useState(0)
  const [persistent, setPersistent] = useState(true)
  const [warning, warn] = useState('')
  useEffect(() => {
    try {
      localStorage.setItem(
        storage,
        JSON.stringify(
          lines.map(({ key, product, qty, pack }) => ({ key, id: product.id, qty, pack })),
        ),
      )
      sessionStorage.setItem(
        storage,
        JSON.stringify(
          Object.fromEntries(lines.filter((l) => l.message).map((l) => [l.key, l.message])),
        ),
      )
    } catch {
      setPersistent(false)
    }
  }, [lines])
  const add: AddItem = (product, qty = 1, pack = product.packaging[0], text = '') => {
    if (
      !valid(product) ||
      !product.packaging.includes(pack) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > limit
    )
      return
    const message = text.trim()
    const same = lines.find(
      (l) => l.product.id === product.id && l.pack === pack && l.message === message,
    )
    if (same && same.qty + qty > limit) {
      warn('В одной позиции может быть до 99 штук. Количество не изменилось.')
      return
    }
    warn('')
    if (same) change(same.key, same.qty + qty)
    else
      set([
        ...lines,
        { key: crypto.getRandomValues(new Uint32Array(3)).join('-'), product, qty, pack, message },
      ])
  }
  function change(key: string, qty: number) {
    if (!Number.isInteger(qty) || qty < 1 || qty > limit) return
    warn('')
    set((rows) => rows.map((l) => (l.key === key ? { ...l, qty } : l)))
  }
  function remove(key?: string) {
    warn('')
    set((rows) => (key ? rows.filter((l) => l.key !== key) : []))
  }
  const method = methods[delivery]
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const total = subtotal + (method.cost ?? 0)
  const count = lines.reduce((sum, l) => sum + l.qty, 0)
  const totalLabel = method.cost === undefined ? 'Итого без доставки' : 'Итого'
  const order = [
    (b.demo ? 'Демонстрационный заказ' : 'Заказ') + ' • ' + b.name,
    ...lines.map(({ product, qty, pack, message }, i) =>
      [
        i + 1 + '. ' + product.name,
        qty + ' × ' + money(product.price) + ' = ' + money(product.price * qty),
        'Упаковка: ' + pack,
        message && 'Поздравление: ' + message,
      ]
        .filter(Boolean)
        .join('\n'),
    ),
    'Получение: ' + method.name + ' (' + costLabel(method.cost).toLowerCase() + ')',
    totalLabel + ': ' + money(total),
  ].join('\n\n')
  return {
    lines,
    add,
    remove,
    change,
    total,
    count,
    delivery,
    choose,
    order,
    totalLabel,
    persistent,
    warning,
  }
}
export type CartState = ReturnType<typeof useCart>
