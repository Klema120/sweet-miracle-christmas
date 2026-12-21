import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag, Menu, X, Volume2, VolumeX } from 'lucide-react'
import { business as b } from '../../config/business'
import { file } from '../../utils/shop'

export function Brand() {
  return (
    <a className="brand" href="#home">
      <img width="48" height="48" src={file(b.logo)} alt="" />
      {b.name}
    </a>
  )
}

export function Header({
  count,
  cart,
  filter,
  sound,
  toggle,
  gifts,
}: {
  count: number
  cart: () => void
  filter: (sets: boolean) => void
  sound: boolean
  toggle: () => void
  gifts: boolean
}) {
  const [small, compact] = useState(false)
  const [menu, open] = useState(false)
  const [section, active] = useState('home')
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const update = () => {
      compact(window.scrollY > 24)
      const sections = ['home', 'catalog', 'delivery', 'contacts']
      let id = 'home'
      for (const s of sections)
        if ((document.getElementById(s)?.getBoundingClientRect().top ?? Infinity) < 150) id = s
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        id = 'contacts'
      active(id)
    }
    update()
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) open(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && menu) {
        open(false)
        trigger.current?.focus()
      }
    }
    function resize() {
      if (window.innerWidth >= 980) open(false)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', resize)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  const links = [
    ['home', 'Главная'],
    ['catalog', 'Каталог'],
    ['sets', 'Подарочные наборы'],
    ...(b.sections.delivery ? [['delivery', 'Доставка']] : []),
    ['contacts', 'Контакты'],
  ]
  const items = links.map(([id, label]) => (
    <a
      key={id}
      href={id === 'sets' ? '#catalog' : '#' + id}
      aria-current={(section === 'catalog' && gifts ? 'sets' : section) === id ? 'location' : undefined}
      onClick={() => {
        open(false)
        if (id === 'catalog' || id === 'sets') filter(id === 'sets')
      }}
    >
      {label}
    </a>
  ))
  return (
    <header
      ref={header}
      className={small ? 'compact' : ''}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) open(false)
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.brand')) open(false)
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav className="desktop" aria-label="Основная навигация">
          {items}
        </nav>
        <div className="actions">
          {b.sections.sound && (
            <button
              aria-label={sound ? 'Выключить звук' : 'Включить звук'}
              aria-pressed={sound}
              onClick={toggle}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
          )}
          <button
            className="bag"
            onClick={() => {
              open(false)
              cart()
            }}
            aria-label={'Корзина, товаров ' + count}
          >
            <ShoppingBag size={24} />
            <span>{count}</span>
          </button>
          <button
            ref={trigger}
            className="menu-trigger"
            aria-expanded={menu}
            aria-label={menu ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => open(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.nav
            aria-label="Мобильная навигация"
            className="mobile"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {items}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
