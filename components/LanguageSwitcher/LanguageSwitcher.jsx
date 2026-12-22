import styles from './LanguageSwitcher.module.scss'

export default function LanguageSwitcher({ isEnglish, setIsEnglish }) {
  return (
    <label className={styles.switchWrapper}>
      <input
        type="checkbox"
        role="switch"
        aria-label="English / Русский"
        checked={isEnglish}
        onChange={event => setIsEnglish(event.target.checked)}
      />
      <span>{isEnglish ? 'Eng' : 'Рус'}</span>
    </label>
  )
}
