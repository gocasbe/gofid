/* eslint-disable @next/next/no-document-import-in-page */
import { Html, Head, Main, NextScript } from 'next/document'
import '../../globals.css'

export default function Document() {
  return (
    <Html>
      
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="preload" href="/_next/static/css/app/layout.css" as="style"/>
        <meta name="theme-color" content="#000000" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="icon" href="/images/logoMaduka.png" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
