import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, CalendarClock, ChevronDown, Gift, MapPin, ShoppingBag, Truck } from 'lucide-react'
import { Brand } from '../components/layout/Header'
import { business as b, endLabel } from '../config/business'
import { money, certificates, costLabel, messenger, file } from '../utils/shop'
import type { AddItem } from '../stores/cart'

const left = () => Math.max(0, Math.ceil((Date.parse(b.deadline) - Date.now()) / 1000))
export function Countdown() {
  const [seconds, set] = useState(left)
  const running = seconds > 0
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => set(left()), 1000)
    return () => clearInterval(id)
  }, [running])
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
  return (
    <section className="timer">
      <div className="wrap">
        <div className="timer-text">
          <CalendarClock size={36} />
          <div>
            <h2>{running ? 'До окончания приёма заказов' : 'Приём заказов завершён'}</h2>
            <p>
              {b.demo && 'Демоверсия · '}
              <time dateTime={b.deadline}>{endLabel}</time>
            </p>
          </div>
        </div>
        {running && (
          <div role="timer" className="count">
            {['дней', 'часов', 'минут', 'секунд'].map((label, i) => (
              <div key={label}>
                <span>{String(values[i]).padStart(2, '0')}</span>
                <small>{label}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
const reveal = {
  initial: { y: 20, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: '90px' },
  transition: { duration: 0.75 },
}

export function More({ add }: { add: AddItem }) {
  const [pick, choose] = useState(0)
  const { delivery } = b
  return (
    <>
      {b.sections.certificates && certificates.length > 0 && (
        <motion.section {...reveal} className="section wrap certificate" id="certificates">
          <div className="paper" aria-hidden="true">
            <motion.div
              key={pick}
              initial={{ rotate: -3, opacity: 0.6 }}
              animate={{ rotate: -6, opacity: 1 }}
            >
              <img src={file(b.logo)} alt="" width="58" height="58" />
              <span>{b.name}</span>
              <b>{money(certificates[pick].price)}</b>
              <small>{b.certificates.name}</small>
            </motion.div>
          </div>
          <div>
            <h2>{b.certificates.name}</h2>
            <p>{b.certificates.description}</p>
            <div className="chips flex flex-wrap gap-2">
              {certificates.map((c, i) => (
                <button key={c.id} aria-pressed={i === pick} onClick={() => choose(i)}>
                  {money(c.price)}
                </button>
              ))}
            </div>
            <button className="pill primary" onClick={() => add(certificates[pick])}>
              <ShoppingBag size={19} />
              Добавить в корзину
            </button>
          </div>
        </motion.section>
      )}
      {b.sections.delivery && (
        <motion.section {...reveal} className="section wrap info" id="delivery">
          <h2>Доставка и&nbsp;самовывоз</h2>
          <div>
            {delivery.methods.map((m, i) => (
              <article key={m.name}>
                {i === 0 ? <Truck /> : <MapPin />}
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.details}</p>
                </div>
                <span>{costLabel(m.cost)}</span>
              </article>
            ))}
            <article>
              <Gift />
              <div>
                <h3>Предзаказ</h3>
                <p>
                  {delivery.preparation} {delivery.preorder}
                </p>
              </div>
            </article>
          </div>
        </motion.section>
      )}
      {b.sections.faq && (
        <motion.section {...reveal} className="section wrap info" id="faq">
          <h2>Частые вопросы</h2>
          <div>
            {b.faq.map((q) => (
              <details key={q.question}>
                <summary>
                  {q.question}
                  <ChevronDown size={22} />
                </summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </motion.section>
      )}
    </>
  )
}
export function Footer() {
  const { contacts } = b
  const tg = messenger(contacts.telegram),
    vk = messenger(contacts.vk)
  return (
    <footer id="contacts">
      <div className="wrap">
        <div className="foot-top">
          <Brand />
          <div className="contacts">
            <h2>Контакты</h2>
            {b.demo && <p>Демонстрационный сайт. Данные вымышлены, заказы не отправляются.</p>}
            {!b.demo && contacts.phone && (
              <a href={'tel:' + contacts.phone.replace(/[^+\d]/g, '')}>{contacts.phone}</a>
            )}
            {tg && <a href={tg}>Telegram</a>}
            {vk && <a href={vk}>ВКонтакте</a>}
            {!b.demo && contacts.address && <p>{contacts.address}</p>}
            {!b.demo && contacts.hours && <p>{contacts.hours}</p>}
            {!b.demo &&
              b.legal
                .filter((l) => l.url)
                .map((l) => (
                  <a key={l.url} href={l.url}>
                    {l.title}
                  </a>
                ))}
          </div>
          <a className="round" href="#home" aria-label="Наверх">
            <ArrowUp />
          </a>
        </div>
        <div
          className="wordmark"
          aria-hidden="true"
          style={{ fontSize: 'min(' + 131 / b.name.length + 'vw,' + 2200 / b.name.length + 'px)' }}
        >
          {b.name}
        </div>
      </div>
    </footer>
  )
}
