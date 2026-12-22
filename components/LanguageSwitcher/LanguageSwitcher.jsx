import styles from './LanguageSwitcher.module.scss'

export default function LanguageSwitcher({ isEnglish, changeLanguage }) {
  return (
    <label className={styles.switchWrapper}>
      <input
        type="checkbox"
        role="switch"
        aria-label="English / Русский"
        checked={isEnglish}
        onChange={event => changeLanguage(event.target.checked ? 'en' : 'ru')}
      />
      <span>{isEnglish ? 'Eng' : 'Рус'}</span>
    </label>
  )
}
