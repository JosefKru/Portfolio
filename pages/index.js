import HomeLayout from '../components/HomeLayout'
import Head from 'next/head'
import { useContext, useState } from 'react'
import {
  Button,
  Cover,
  Portfolio,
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

const LOAD_MORE_STEP = 2

let savedPortfolio

export default function Home({ initialPortfolio, total }) {
  const [previous] = useState(() => savedPortfolio)
  const [portfolio, setPortfolio] = useState(previous?.items || initialPortfolio)
  const [loadedAmount, setLoadedAmount] = useState(portfolio.length)
  const [isLoading, setIsLoading] = useState(false)
  const { language, isEnglish, changeLanguage } = useContext(LanguageContext)

  const showLoadButton = total > loadedAmount

  const getMoreProjects = async () => {
    setIsLoading(true)
    try {
      const data = await fetch(
        `/api/data?start=${loadedAmount}&end=${loadedAmount + LOAD_MORE_STEP}`
      ).then((response) => response.json())
      setLoadedAmount(loadedAmount + LOAD_MORE_STEP)
      setPortfolio([...portfolio, ...data.portfolioList])
      setIsLoading(false)
    } catch (error) {
      console.log(error)
      setIsLoading(false)
    }
  }

  return (
    <div>
      <IntlProvider locale={language} messages={isEnglish ? en : ru}>
        <Head>
          <title>{isEnglish ? 'Alyakin Ivan' : 'Алякин Иван'}</title>
        </Head>

        <HomeLayout {...{ isEnglish, changeLanguage }} initialOffset={previous?.offset}>
          {go => [
            <Cover key="home" isEnglish={isEnglish} onContact={() => go(3)} />,
            <div key="portfolio">
              <Title>{isEnglish ? 'My portfolio' : 'Портфолио'}</Title>
              <PortfolioGrid>
                {portfolio.map((item) => (
                  <Portfolio
                    key={item?.slug?.current}
                    isEnglish={isEnglish}
                    onOpen={event => {
                      const section = event.currentTarget.closest('section')
                      savedPortfolio = {
                        items: portfolio,
                        offset: section.parentElement.scrollTop - section.offsetTop,
                      }
                    }}
                    {...item}
                  />
                ))}
              </PortfolioGrid>
              {showLoadButton && (
                <div style={{ textAlign: 'center' }}>
                  <Button onClick={getMoreProjects} disabled={isLoading}>
                    {isEnglish ? 'Load more...' : 'Загрузить больше...'}
                  </Button>
                </div>
              )}
            </div>,
            <div key='about'>
              <Title>{isEnglish ? 'About me' : 'Обо мне'}</Title>
              <AboutMe />
            </div>,
            <div key='contact'>
              <Title>{isEnglish ? 'Contact me' : 'Напишите мне'}</Title>
              <Contact isEnglish={isEnglish} />
            </div>,
          ]}
        </HomeLayout>
      </IntlProvider>
    </div>
  )
}

export const getStaticProps = async () => {
  const { portfolioList, total } = await loadData(0, LOAD_MORE_STEP)

  return {
    revalidate: 60,
    props: {
      initialPortfolio: portfolioList,
      total,
    },
  }
}
