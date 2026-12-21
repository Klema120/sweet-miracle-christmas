import { Component, lazy, Suspense, useState, useRef, useEffect, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, Hand, RotateCcw } from 'lucide-react'
import { business as b } from '../../config/business'
import { chime, file } from '../../utils/shop'

const Scene = lazy(() => import('./Scene'))
class Boundary extends Component<{ children: ReactNode; disable: () => void }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    this.props.disable()
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}

function supported() {
  const info = navigator as Navigator & { deviceMemory?: number; connection?: { saveData: boolean } }
  if (
    !b.sections.three ||
    info.connection?.saveData ||
    (info.deviceMemory ?? 4) < 3 ||
    navigator.hardwareConcurrency <= 2
  )
    return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}
export function BoxStage({ sound, catalog }: { sound: boolean; catalog: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [enabled, enable] = useState(false)
  const [started, start] = useState(false)
  const [waiting, wait] = useState(false)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [paused, pause] = useState(document.hidden)
  const visible = useInView(stage)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) {
      setReady(false)
      return
    }
    const id = setTimeout(() => {
      if (supported()) {
        enable(true)
        if (!matchMedia('(pointer: coarse)').matches) start(true)
      }
    }, 100)
    const handle = () => pause(document.hidden)
    document.addEventListener('visibilitychange', handle)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', handle)
    }
  }, [reduced])
  const active = enabled && started && !reduced
  useEffect(() => {
    if (!waiting) return
    const reveal = () => {
      wait(false)
      setOpen(true)
    }
    if (!active || ready) {
      reveal()
      return
    }
    // Slow or unavailable graphics must never hold up the catalogue.
    const timeout = setTimeout(() => {
      enable(false)
      reveal()
    }, 5000)
    return () => clearTimeout(timeout)
  }, [waiting, active, ready])
  function toggle() {
    if (waiting) {
      wait(false)
      return
    }
    if (!open && sound) chime(true)
    if (!open && enabled && !reduced && !ready) {
      start(true)
      wait(true)
    } else setOpen(!open)
  }
  return (
    <div
      className={'stage' + (open ? ' opened' : '')}
      ref={stage}
      onPointerDown={() => start(true)}
      data-mode={ready && active ? '3d' : 'poster'}
    >
      <div className="shadow-box" />
      <div className="model" aria-hidden="true">
        {(!ready || !active) && (
          <img
            className="poster"
            alt=""
            fetchPriority="high"
            src={file('images/' + (open ? 'open' : 'closed') + '.webp')}
          />
        )}
        {active && (
          <Boundary disable={() => enable(false)}>
            <Suspense fallback={null}>
              <Scene
                open={open}
                pointer={pointer}
                run={visible && !paused}
                ready={setReady}
                disable={enable}
              />
            </Suspense>
          </Boundary>
        )}
      </div>
      {open && (
        <div className="magic" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              style={{
                left: 10 + ((i * 13) % 80) + '%',
                animationDelay: i * 0.045 + 's',
                width: 3 + (i % 5),
              }}
            />
          ))}
        </div>
      )}
      <button
        className="box-hit"
        aria-label={waiting ? 'Отменить открытие' : open ? 'Закрыть подарок' : 'Открыть подарок'}
        aria-pressed={open}
        onClick={toggle}
        onPointerMove={(event) => {
          const r = event.currentTarget.getBoundingClientRect()
          pointer.current = {
            x: (event.clientX - r.left) / r.width - 0.5,
            y: (event.clientY - r.top) / r.height - 0.5,
          }
        }}
        onPointerLeave={() => (pointer.current = { x: 0, y: 0 })}
      />
      <div className="hint">
        {open ? (
          <>
            <button aria-label="Вернуть крышку" onClick={toggle}>
              <RotateCcw size={18} />
            </button>
            <a href="#catalog" onClick={catalog}>
              Перейти в каталог
              <ArrowRight size={17} />
            </a>
          </>
        ) : (
          <button onClick={toggle}>
            <Hand size={18} />
            {waiting ? 'Открываем подарок…' : 'Нажмите, чтобы открыть'}
          </button>
        )}
      </div>
    </div>
  )
}
