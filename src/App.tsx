import { useState } from 'react'
import { Header } from './components/layout/Header'
import { Cart } from './components/cart/Cart'
import { Catalog, ProductDetails, all } from './components/catalog/Catalog'
import { Hero } from './sections/Hero'
import { More, Countdown, Footer } from './sections/More'
import { business as b } from './config/business'
import { chime } from './utils/shop'
import { useCart, type AddItem } from './stores/cart'
import type { Product } from './types/business'

export default function App() {
  const cart = useCart()
  const [dialog, show] = useState<Product | 'cart' | null>(null)
  const [sound, setSound] = useState(false)
  const [filter, set] = useState(all)
  const browse = (sets = false) => set({ ...all, category: sets ? 'sets' : 'all' })
  const add: AddItem = (...args) => {
    cart.add(...args)
    show('cart')
    if (sound) chime()
  }
  const close = () => show(null)
  return (
    <>
      <a className="skip" href="#catalog">
        К каталогу
      </a>
      <Header
        gifts={filter.category === 'sets'}
        count={cart.count}
        cart={() => show('cart')}
        filter={browse}
        sound={sound}
        toggle={() => {
          if (!sound) chime()
          setSound(!sound)
        }}
      />
      <main id="home">
        <Hero filter={browse} sound={sound} />
        {b.sections.countdown && <Countdown />}
        <Catalog filter={filter} set={set} add={add} view={show} />
        {dialog === 'cart' ? (
          <Cart
            cart={cart}
            close={close}
            browse={() => {
              close()
              browse()
              requestAnimationFrame(() => {
                location.hash = 'catalog'
                document.getElementById('catalog')?.scrollIntoView()
              })
            }}
          />
        ) : (
          dialog && <ProductDetails p={dialog} add={add} close={close} />
        )}
        <More add={add} />
      </main>
      <Footer />
    </>
  )
}
