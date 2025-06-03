/* eslint-disable @next/next/no-document-import-in-page */
// pages/_document.tsx
import { Html, Head, Main, NextScript } from "next/document";
import { colors } from "@/utils/colors";
export default function Document() {
  return (
    <Html lang="fr">
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/images/logoMaduka.png" />
        <meta name="theme-color" content={colors.orange} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
