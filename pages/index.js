import Head from "next/head";
import localFont from "next/font/local";
import { Archivo, JetBrains_Mono, Caveat } from "next/font/google";
import Stadium from "../components/Stadium";
import { getAllPosts } from "../utils/api";

// Hanson Bold by Finn Hanberg / Hanson Method (instagram.com/hanson.method), Creative Commons, credit the author.
const hanson = localFont({ src: "../styles/fonts/Hanson-Bold.woff2", weight: "700", variable: "--font-hanson" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono" });
const caveat = Caveat({ subsets: ["latin"], weight: "500", variable: "--font-caveat", preload: false }); // only the Experience note

export default function Home({ posts }) {
  return (
    <>
      <Head>
        <title>Josh Tetteh · The Stadium</title>
        <meta name="description" content="Josh Tetteh, product designer and engineer in Accra, Ghana. Every section is a project." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#F3F1EC" />
        <style>{"html,body{background:#F3F1EC!important}"}</style>
      </Head>
      <div className={`stadium antialiased ${hanson.variable} ${archivo.variable} ${jbmono.variable} ${caveat.variable}`}>
        <Stadium posts={posts} />
      </div>
    </>
  );
}

// 07 Contact's About lists the blog: the memoir in chapter order, then the rest newest first (getAllPosts' order).
export async function getStaticProps() {
  const posts = getAllPosts(["slug", "title", "chapter", "tag"]).sort((a, b) => (a.chapter ?? Infinity) - (b.chapter ?? Infinity));
  return { props: { posts } };
}
