import { useRef, useLayoutEffect, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'

export function Dialog({
  close,
  children,
  side = false,
}: {
  close: () => void
  children: ReactNode
  side?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    const focus = document.activeElement
    node.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = ''
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className={side ? 'drawer' : ''}
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <motion.div
        className="sheet"
        initial={side ? { x: '100%' } : { y: 24, opacity: 0 }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
      >
        <button className="round close" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        {children}
      </motion.div>
    </dialog>
  )
}
export function Quantity({ qty, change }: { qty: number; change: (n: number) => void }) {
  return (
    <div className="quantity">
      <button disabled={qty <= 1} aria-label="Уменьшить количество" onClick={() => change(qty - 1)}>
        <Minus size={16} />
      </button>
      <span aria-live="polite">{qty}</span>
      <button disabled={qty >= 99} aria-label="Увеличить количество" onClick={() => change(qty + 1)}>
        <Plus size={16} />
      </button>
    </div>
  )
}
