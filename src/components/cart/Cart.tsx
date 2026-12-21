import { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, ShoppingBag, Copy, Check, Trash2 } from 'lucide-react'
import { business as b } from '../../config/business'
import { file, methods, messenger, money, costLabel } from '../../utils/shop'
import type { CartState } from '../../stores/cart'
import { Dialog, Quantity } from '../ui/Dialog'

export function Cart({
  cart,
  close,
  browse,
}: {
  cart: CartState
  close: () => void
  browse: () => void
}) {
  const {
    count,
    lines,
    delivery,
    change,
    choose,
    remove,
    total,
    order,
    totalLabel,
    persistent,
    warning,
  } = cart
  const [summary, show] = useState(false)
  const [confirm, ask] = useState(false)
  const [status, report] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const link = messenger(b.contacts.telegram) || messenger(b.contacts.vk)
  async function copy() {
    try {
      await navigator.clipboard.writeText(order)
      report('Скопировано')
    } catch {
      preview.current?.focus()
      preview.current?.select()
      report('Текст выделен. Скопируйте его вручную.')
    }
  }
  return (
    <Dialog side close={close}>
      <div className="basket">
        <h2 id="dialog-title">{summary ? 'Текст заказа' : 'Корзина'}</h2>
        {!count ? (
          <div className="empty">
            <ShoppingBag size={40} />
            <h3>Корзина пуста</h3>
            <p>Выберите сладости в каталоге.</p>
            <button className="pill primary" onClick={browse}>
              Смотреть каталог
              <ArrowRight size={18} />
            </button>
          </div>
        ) : summary ? (
          <div className="scroll summary">
            <button
              className="back"
              onClick={() => {
                show(false)
                report('')
              }}
            >
              <ArrowLeft size={18} />К корзине
            </button>
            <textarea ref={preview} aria-label="Сформированный заказ" readOnly value={order} />
            {(!link || b.demo) && (
              <p className="note">
                {b.demo
                  ? 'Демонстрационный режим. Заказ не отправляется, оплата отключена.'
                  : 'Мессенджер не подключён. Скопируйте заказ для передачи кондитеру.'}
              </p>
            )}
            <button className="pill primary w-full" onClick={copy}>
              {status === 'Скопировано' ? <Check size={19} /> : <Copy size={19} />}Скопировать заказ
            </button>
            <p role="status">{status}</p>
            {link && (
              <a className="pill w-full" href={link} target="_blank" rel="noopener noreferrer">
                Открыть мессенджер
                <ArrowRight size={18} />
              </a>
            )}
          </div>
        ) : (
          <div className="scroll basket-body">
            {warning && <p role="alert">{warning}</p>}
            {!persistent && (
              <p role="alert">Хранилище недоступно. После перезагрузки корзина может сброситься.</p>
            )}
            {lines.map((l) => (
              <article key={l.key} className="line">
                <img src={file(l.product.certificate ? b.logo : 'images/' + l.product.image)} alt="" />
                <div>
                  <h3>{l.product.name}</h3>
                  <p>{l.pack}</p>
                  {l.message && <p className="message">«{l.message}»</p>}
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                    <Quantity qty={l.qty} change={(n) => change(l.key, n)} />
                    <b>{money(l.product.price * l.qty)}</b>
                  </div>
                </div>
                <button
                  aria-label={'Удалить ' + l.product.name}
                  className="delete"
                  onClick={() => {
                    remove(l.key)
                    ask(false)
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
            <div className="clear">
              {confirm ? (
                <>
                  <span>Удалить все товары?</span>
                  <button
                    onClick={() => {
                      remove()
                      ask(false)
                    }}
                  >
                    Да, удалить
                  </button>
                  <button onClick={() => ask(false)}>Отмена</button>
                </>
              ) : (
                <button onClick={() => ask(true)}>Очистить корзину</button>
              )}
            </div>
            <fieldset>
              <legend>Способ получения</legend>
              {methods.map((m, i) => (
                <label key={m.name}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={delivery === i}
                    onChange={() => choose(i)}
                  />
                  {m.name}
                  <span className="ml-auto">{costLabel(m.cost)}</span>
                </label>
              ))}
            </fieldset>
            <p className="note">{methods[delivery].details}</p>
            {lines.some((l) => l.message) && (
              <p className="note">Поздравления хранятся только в этой вкладке до её закрытия.</p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 my-5">
              {totalLabel}
              <strong>{money(total)}</strong>
            </div>
            <button className="pill primary w-full" onClick={() => show(true)}>
              Сформировать заказ
              <ArrowRight size={18} />
            </button>
            <button className="continue" onClick={close}>
              Продолжить покупки
            </button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
