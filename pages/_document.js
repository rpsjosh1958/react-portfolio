import { Html, Head, Main, NextScript } from 'next/document';

// Fonts for the blog, resume and editor pages. The homepage self-hosts its own through next/font, so it skips
// this render-blocking stylesheet. If the homepage ever gets a client-side <Link> to those pages, load this there instead.
const FONTS = 'https://fonts.googleapis.com/css2?family=Hind:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap';

export default function Document({ __NEXT_DATA__ }) {
  const legacyFonts = __NEXT_DATA__.page !== '/';
  return (
    <Html lang="en">
      <Head>
        {legacyFonts && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="stylesheet" href={FONTS} />
          </>
        )}
      </Head>
      <body className="bg-white dark:bg-black text-black dark:text-white">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
