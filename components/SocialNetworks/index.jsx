import { FiSend, FiGithub, FiCode, FiFileText } from 'react-icons/fi'
import styles from './index.module.scss'

const links = [
  { label: 'Telegram', href: 'https://t.me/josefk_ru', Icon: FiSend },
  { label: 'GitHub', href: 'https://github.com/JosefKru', Icon: FiGithub },
  { label: 'Codewars', href: 'https://www.codewars.com/users/JosefK', Icon: FiCode },
  { label: 'CV (PDF)', href: '/CV.pdf', Icon: FiFileText },
]

export default function SocialNetworks() {
  return (
    <ul className={styles.list}>
      {links.map(({ label, href, Icon }) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}
