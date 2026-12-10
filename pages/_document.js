import { Html, Head, Main, NextScript } from 'next/document';

// Fonts for the resume and editor pages. The homepage and the blog self-host theirs through next/font (Stadium/ui),
// so they skip this render-blocking stylesheet. If they ever get a client-side <Link> to those pages, load this there instead.
const FONTS = 'https://fonts.googleapis.com/css2?family=Hind:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap';

// The homepage intro (Stadium/index): hide its pieces before the first paint so they don't flash in and out.
// Never under reduced motion, and back on their own after 4s if the app never takes over.
const INTRO = 'matchMedia("(prefers-reduced-motion: reduce)").matches||(document.documentElement.classList.add("st-intro"),setTimeout(function(){document.documentElement.classList.remove("st-intro")},4000))';

export default function Document({ __NEXT_DATA__ }) {
  const legacyFonts = !['/', '/blog', '/blog/[slug]'].includes(__NEXT_DATA__.page);
  return (
    <Html lang="en">
      <Head>
        {__NEXT_DATA__.page === '/' && <script dangerouslySetInnerHTML={{ __html: INTRO }} />}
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
