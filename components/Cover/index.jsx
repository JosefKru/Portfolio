import styles from './index.module.scss'
import { FiArrowUpRight } from 'react-icons/fi'

export default function Cover({ isEnglish, onContact }) {
  return (
    <div className={styles.cover}>
      <h1>
        <span className={styles.firstName}>{isEnglish ? 'Ivan' : 'Иван'}</span>{' '}
        <span className={styles.lastName}>{isEnglish ? 'Alyakin' : 'Алякин'}</span>
      </h1>
      <p>
        Software Engineer
        <span className={styles.fields}>
          <span>Frontend</span>
          <span>Backend</span>
          <span>AI Integration</span>
        </span>
      </p>
      <button onClick={onContact}>
        {isEnglish ? 'Get in touch' : 'Написать мне'} <FiArrowUpRight />
      </button>
    </div>
  )
}
