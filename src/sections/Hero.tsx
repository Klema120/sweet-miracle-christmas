import { motion } from 'framer-motion'
import { ArrowDown, Gift, Snowflake } from 'lucide-react'
import { business as b } from '../config/business'
import { BoxStage } from '../components/three/BoxStage'
import { file } from '../utils/shop'

export function Hero({ filter, sound }: { filter: (sets: boolean) => void; sound: boolean }) {
  return (
    <section className="hero" aria-label={b.collection}>
      <picture>
        <source media="(max-width: 759px)" srcSet={file('images/stage-800.webp')} />
        <img
          className="scene-bg"
          aria-hidden="true"
          src={file('images/stage.webp')}
          alt=""
          fetchPriority="high"
        />
      </picture>
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 46 }, (_, i) => (
          <i
            key={i}
            style={{
              top: ((i * 89) % 97) + '%',
              left: ((i * 17) % 100) + '%',
              width: 1 + (i % 3),
              animationDelay: -i * 1.35 + 's',
              animationDuration: 8 + (i % 7) + 's',
            }}
          />
        ))}
      </div>
      <div className="wrap hero-wrap">
        <motion.div
          className="intro"
          initial={{ y: 12, opacity: 0.2 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="eyebrow">
            <Snowflake size={21} />
            {b.collection}
            <i />
          </div>
          <h1>
            <span>
              {b.headline[0]}
              <br />
              {b.headline[1]}
            </span>
            <br />
            <em>{b.headline[2]}</em>
          </h1>
          <p>{b.description}</p>
          <div className="cta">
            <motion.a
              whileTap={{ scale: 0.96 }}
              href="#catalog"
              onClick={() => filter(true)}
              className="pill primary"
            >
              <Gift size={21} />
              Выбрать подарок
            </motion.a>
            <a href="#catalog" onClick={() => filter(false)} className="secondary">
              Смотреть каталог
              <ArrowDown size={17} />
            </a>
          </div>
        </motion.div>
        <BoxStage sound={sound} catalog={() => filter(false)} />
      </div>
    </section>
  )
}
