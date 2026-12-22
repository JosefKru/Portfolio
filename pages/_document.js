import { Html, Head, Main, NextScript } from 'next/document'

function MyDocument() {
  return (
    <Html className='ru-lang'>
      <Head>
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
