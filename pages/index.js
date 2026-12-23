import HomeLayout, { goToSection } from '../components/HomeLayout'
import Head from 'next/head'
import { useContext, useState } from 'react'
import {
  Cover,
  PortfolioGrid,
  Title,
  AboutMe,
  Contact,
} from '../components'
import { loadData } from './api/data'
import { IntlProvider } from 'react-intl'
import en from './../locales/en.json'
import ru from './../locales/ru.json'
import { LanguageContext } from '../contexts/LanguageContext'

let savedIndex

export default function Home({ initialPortfolio }) {
  const [previous] = useState(() => savedIndex)
  const [activeSection, setActiveSection] = useState(previous == null ? 'home' : 'portfolio')
  const { language, isEnglish, changeLanguage } = useContext(LanguageContext)

  return (
    <div>
      <IntlProvider locale={language} messages={isEnglish ? en : ru}>
        <Head>
          <title>{isEnglish ? 'Alyakin Ivan' : 'Алякин Иван'}</title>
        </Head>

        <HomeLayout
          isEnglish={isEnglish}
          changeLanguage={changeLanguage}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        >
          <section id="home" tabIndex={-1} aria-label={isEnglish ? 'Home' : 'Главная'}>
            <Cover isEnglish={isEnglish} onContact={() => goToSection('contact')} />
          </section>

          <section id="portfolio" tabIndex={-1} aria-label={isEnglish ? 'Portfolio' : 'Портфолио'}>
            <PortfolioGrid
              items={initialPortfolio}
              isEnglish={isEnglish}
              active={activeSection === 'portfolio'}
              initialIndex={previous ?? 0}
              onOpen={index => { savedIndex = index }}
            />
          </section>

          <section id="about" tabIndex={-1} aria-label={isEnglish ? 'About me' : 'Обо мне'}>
            <div>
              <Title>{isEnglish ? 'About me' : 'Обо мне'}</Title>
              <AboutMe />
            </div>
          </section>

          <section id="contact" tabIndex={-1} aria-label={isEnglish ? 'Contact' : 'Контакты'}>
            <div>
              <Title>{isEnglish ? 'Contact me' : 'Напишите мне'}</Title>
              <Contact isEnglish={isEnglish} />
            </div>
          </section>
        </HomeLayout>
      </IntlProvider>
    </div>
  )
}

export const getStaticProps = async () => {
  const { portfolioList } = await loadData()

  return {
    revalidate: 60,
    props: {
      initialPortfolio: portfolioList,
    },
  }
}
