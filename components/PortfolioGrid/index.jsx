import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi'
import Portfolio from '../Portfolio'
import Title from '../Title'
import styles from './index.module.scss'

const variants = {
  enter: direction => ({ x: direction * 100 + '%', opacity: 0, scale: .95 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: direction => ({ x: -direction * 100 + '%', opacity: 0, scale: .95 }),
}

export default function PortfolioGrid({ items, isEnglish, active, initialIndex, onOpen }) {
  const [size, setSize] = useState(2)
  const [index, setIndex] = useState(initialIndex)
  const [direction, setDirection] = useState(1)
  const touch = useRef(null)
  const heading = useRef(null)
  const reduced = useReducedMotion()
  const pages = Math.ceil(items.length / size)
  const page = Math.min(Math.floor(index / size), pages - 1)
  const first = page * size
  const label = isEnglish ? 'My portfolio' : 'Портфолио'

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 800px)')
    const resize = () => setSize(narrow.matches ? 1 : 2)
    resize()
    narrow.addEventListener('change', resize)
    return () => narrow.removeEventListener('change', resize)
  }, [])

  const move = useCallback(step => {
    if (pages < 2) return
    setDirection(step)
    setIndex(((page + step + pages) % pages) * size)
  }, [page, pages, size])

  useEffect(() => {
    if (!active || pages < 2) return
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select')) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      if (event.target.closest('a')) heading.current.focus({ preventScroll: true })
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [active, pages, move])

  return (
    <div className={styles.carousel}
      onTouchStart={e => {
        e.stopPropagation()
        touch.current = e.touches.length === 1 ? e.touches[0] : null
      }}
      onTouchEnd={e => {
        e.stopPropagation()
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.clientX
        const dy = e.changedTouches[0].clientY - touch.current.clientY
        if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1)
      }}>
      <div className={styles.heading} tabIndex={-1} ref={heading}>
        <Title>{label}</Title>
        {pages > 1 && <div className={styles.controls}>
          <button onClick={() => move(-1)} aria-label={isEnglish ? 'Previous projects' : 'Предыдущие проекты'}><FiArrowLeft /></button>
          <span aria-live="polite" aria-atomic="true">{String(page + 1).padStart(2, '0')} / {String(pages).padStart(2, '0')}</span>
          <button onClick={() => move(1)} aria-label={isEnglish ? 'Next projects' : 'Следующие проекты'}><FiArrowRight /></button>
        </div>}
      </div>
      <div className={styles.window}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div className={styles.cards} key={first} custom={direction}
            style={{ '--size': size }} variants={variants} initial="enter" animate="center" exit="exit"
            transition={{ duration: reduced ? 0 : .42, ease: [.22, .7, .25, 1] }}>
            {items.slice(first, first + size).map((item, i) => (
              <Portfolio key={item.slug.current} {...item} isEnglish={isEnglish}
                onOpen={() => onOpen(first + i)} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      {pages > 1 && <div className={styles.progress} aria-hidden="true">
        <span style={{ width: 100 / pages + '%', transform: 'translateX(' + page * 100 + '%)' }} />
      </div>}
    </div>
  )
}
