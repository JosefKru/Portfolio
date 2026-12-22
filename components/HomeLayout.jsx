import { useEffect, useRef, useState } from 'react'
import { FiHome, FiGrid, FiUser, FiMail } from 'react-icons/fi'
import LanguageSwitcher from './LanguageSwitcher/LanguageSwitcher'
import SocialNetworks from './SocialNetworks'
import styles from './HomeLayout.module.scss'

const icons = [FiHome, FiGrid, FiUser, FiMail]

export default function HomeLayout({ isEnglish, changeLanguage, children, initialOffset }) {
  const [active, setActive] = useState(initialOffset != null ? 1 : 0)
  const viewport = useRef(null)
  const start = useRef(null)
  const labels = isEnglish ? ['Home', 'Portfolio', 'About me', 'Contact']
    : ['Главная', 'Портфолио', 'Обо мне', 'Контакты']

  function go(index) {
    const section = viewport.current.children[index]
    if (!section) return
    section.scrollIntoView({ block: 'start' })
    section.focus({ preventScroll: true })
  }

  useEffect(() => {
    const panel = viewport.current
    if (initialOffset != null) {
      panel.scrollTo({ top: panel.children[1].offsetTop + initialOffset, behavior: 'instant' })
    }
  }, [initialOffset])

  useEffect(() => {
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey ||
          event.target.closest('input, textarea, select, [contenteditable]')) return
      if (event.key === 'ArrowRight') go(active + 1)
      if (event.key === 'ArrowLeft') go(active - 1)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [active])

  return (
    <div className={styles.app} data-screen={active}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return
        const style = event.currentTarget.style
        style.setProperty('--x', (event.clientX / window.innerWidth - .5) * 24 + 'px')
        style.setProperty('--y', (event.clientY / window.innerHeight - .5) * 20 + 'px')
      }}>
      <header className={styles.bar}>
        <SocialNetworks />
        <div className={styles.language}>
          <LanguageSwitcher {...{ isEnglish, changeLanguage }} />
        </div>
      </header>
      <div className={styles.art} aria-hidden="true" />
      <main className={styles.viewport} ref={viewport}
        onScroll={event => {
          const panel = event.currentTarget
          const middle = panel.scrollTop + panel.clientHeight / 2
          setActive(Array.from(panel.children).findIndex(el => el.offsetTop + el.offsetHeight > middle))
        }}
        onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={e => {
          if (!start.current || e.target.closest('input, textarea')) return
          const dx = e.changedTouches[0].clientX - start.current.clientX
          const dy = e.changedTouches[0].clientY - start.current.clientY
          if (Math.abs(dx) > Math.max(65, 2 * Math.abs(dy))) go(active + (dx < 0 ? 1 : -1))
        }}>
        {children(go).map((child, i) => (
          <section key={i} tabIndex={-1} aria-label={labels[i]}>
            {child}
          </section>
        ))}
      </main>
      <nav className={styles.nav} aria-label={isEnglish ? 'Sections' : 'Разделы'} style={{ '--active': active }}>
        {labels.map((label, i) => {
          const Icon = icons[i]
          return <button key={i} aria-current={active === i ? 'page' : undefined}
            onClick={() => go(i)}><Icon />{label}</button>
        })}
      </nav>
    </div>
  )
}
