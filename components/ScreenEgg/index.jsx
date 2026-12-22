import cl from 'classnames'
import { useState } from 'react'
import styles from './index.module.scss'

export default function ScreenEgg({ className, type, children }) {
  const [seen, setSeen] = useState(false)
  return (
    <div
      className={cl(className, styles.screenEgg,
        type === 'right' ? styles.screenEggRight : styles.screenEggLeft,
        !seen && styles.pulse
      )}
      onMouseEnter={() => setSeen(true)}
      onFocus={() => setSeen(true)}
    >
      {children}
    </div>
  )
}
