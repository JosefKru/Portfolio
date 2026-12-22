import { Html, Head, Main, NextScript } from 'next/document'

function MyDocument() {
  return (
    <Html className='ru-lang'>
      <Head>
        <link rel='preload' href='/fonts/montserrat-cyrillic.woff2' as='font' type='font/woff2' crossOrigin='anonymous' />
        <link rel='icon' type='image/png' href='/favicon/icon.png' />
        <link rel='apple-touch-icon' href='/favicon/icon.png' />
        <link rel='manifest' href='/favicon/manifest.json' />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

export default MyDocument
