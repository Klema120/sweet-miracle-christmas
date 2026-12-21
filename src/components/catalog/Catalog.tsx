import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDownWideNarrow, ChevronDown, Search, ShoppingBag, Plus, X } from 'lucide-react'
import { business as b } from '../../config/business'
import { file, valid, money } from '../../utils/shop'
import type { Product } from '../../types/business'
import type { AddItem } from '../../stores/cart'
import { Dialog, Quantity } from '../ui/Dialog'

const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е').trim()
export interface Filter {
  category: string
  query: string
  sort: string
}
export const all: Filter = { category: 'all', query: '', sort: 'default' }

export function Catalog({
  filter,
  set,
  add,
  view,
}: {
  filter: Filter
  set: (f: Filter) => void
  add: AddItem
  view: (p: Product) => void
}) {
  const { category, query, sort } = filter
  const items = b.products.filter(
    (p) =>
      (category === 'all' || category === p.category || (category === 'sets' && p.giftSet)) &&
      normalize([p.name, p.description, p.details].join(' ')).includes(normalize(query)),
  )
  if (sort !== 'default') items.sort((a, b) => (a.price - b.price) * (sort === 'asc' ? 1 : -1))
  return (
    <section className="wrap section" id="catalog">
      <div className="catalog-head">
        <h2>Каталог</h2>
        <div className="tools">
          <label className="field search">
            <Search size={19} />
            <input
              aria-label="Поиск по каталогу"
              placeholder="Найти десерт"
              value={query}
              onChange={(e) => set({ ...filter, query: e.target.value })}
            />
            {query && (
              <button aria-label="Очистить поиск" onClick={() => set({ ...filter, query: '' })}>
                <X size={17} />
              </button>
            )}
          </label>
          <label className="field sort">
            <ArrowDownWideNarrow size={19} />
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(e) => set({ ...filter, sort: e.target.value })}
            >
              <option value="default">По порядку</option>
              <option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option>
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
      </div>
      <div className="chips flex flex-wrap gap-2">
        {b.categories.map((c) => (
          <button
            key={c.id}
            aria-pressed={category === c.id}
            onClick={() => set({ ...filter, category: c.id })}
          >
            {c.name}
          </button>
        ))}
      </div>
      {b.demo && <p className="note demo-text">Демоверсия. Товары, цены и состав вымышлены.</p>}
      {b.promotions.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
        {items.map((p, i) => (
          <motion.article
            className="product"
            key={p.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '140px' }}
            transition={{ duration: 0.45, delay: (i % 3) * 0.05 }}
          >
            <button aria-label={p.name} className="product-open" onClick={() => view(p)}>
              <span className="crop">
                <img alt="" width="506" height="506" loading="lazy" src={file('images/' + p.image)} />
              </span>
              <span className="product-name">{p.name}</span>
            </button>
            <p>{p.description}</p>
            <div className="flex items-center justify-between gap-3 mt-auto">
              <strong>{money(p.price)}</strong>
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="pill small"
                disabled={!valid(p)}
                onClick={() => add(p)}
              >
                <Plus size={18} />
                {valid(p) ? 'В корзину' : 'Нет в наличии'}
              </motion.button>
            </div>
          </motion.article>
        ))}
      </div>
      {!items.length && (
        <div className="empty" role="status">
          <Search />
          <h3>Ничего не нашлось</h3>
          <p>Попробуйте другой запрос или категорию.</p>
          <button className="pill" onClick={() => set(all)}>
            Сбросить фильтры
          </button>
        </div>
      )}
    </section>
  )
}

export function ProductDetails({ p, add, close }: { p: Product; add: AddItem; close: () => void }) {
  const [qty, change] = useState(1)
  const [pack, choose] = useState(p.packaging[0])
  const [message, write] = useState('')
  return (
    <Dialog close={close}>
      <div className="detail scroll">
        <img className="detail-photo" src={file('images/' + p.image)} alt={p.description} />
        <div className="detail-text">
          <span className="eyebrow">
            {b.demo && 'Демо · '}
            {valid(p) ? 'В наличии' : 'Нет в наличии'}
          </span>
          <h2 id="dialog-title">{p.name}</h2>
          <p>{p.details}</p>
          <details>
            <summary>Состав и аллергены</summary>
            <p>
              {b.demo && 'Пример состава. '}
              {p.ingredients || 'Состав уточняйте у кондитера.'}
            </p>
            <p>{p.allergens || 'Данных об аллергенах нет. Уточните их у кондитера до заказа.'}</p>
          </details>
          <label>
            Упаковка
            <select value={pack} onChange={(e) => choose(e.target.value)}>
              {p.packaging.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Поздравление
            <textarea
              rows={2}
              placeholder="По желанию"
              maxLength={180}
              value={message}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 my-5">
            <Quantity qty={qty} change={change} />
            <strong>{money(p.price * qty)}</strong>
          </div>
          <button
            className="pill primary w-full"
            disabled={!valid(p)}
            onClick={() => add(p, qty, pack, message)}
          >
            <ShoppingBag size={19} />
            Добавить в корзину
          </button>
        </div>
      </div>
    </Dialog>
  )
}
