import { useState } from "react";
import Head from "next/head";
import localFont from "next/font/local";
import { Archivo, JetBrains_Mono, Caveat } from "next/font/google";

// Hanson Bold by Finn Hanberg / Hanson Method (instagram.com/hanson.method), Creative Commons, credit the author.
const hanson = localFont({ src: "../../styles/fonts/Hanson-Bold.woff2", weight: "700", variable: "--font-hanson" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const jbmono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono" });
const caveat = Caveat({ subsets: ["latin"], weight: "500", variable: "--font-caveat", preload: false }); // only the Experience note

// The paper the homepage and the blog sit on. Its fonts are self-hosted, so these pages skip _document's Google Fonts.
export function Paper({ title, description, children }) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#F3F1EC" />
        <style>{"html,body{background:#F3F1EC!important}"}</style>
      </Head>
      <div className={`stadium antialiased ${hanson.variable} ${archivo.variable} ${jbmono.variable} ${caveat.variable}`}>{children}</div>
    </>
  );
}

export const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-st-blue";
export const Arrow = ({ size = 16, d = "M7 17L17 7M8 7h9v9" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d={d} /></svg>
);
export const BACK = "M19 12H5M11 6l-6 6 6 6", NEXT = "M5 12h14M13 6l6 6-6 6";
export const pad = (n) => String(n).padStart(2, "0");
export const chip = "px-2.5 py-1.5 text-[11px] font-bold tracking-[.06em] shadow-[inset_0_0_0_1.5px_#111]";
export const outline = `inline-flex min-h-[44px] items-center gap-2.5 px-4 text-[11px] font-bold tracking-[.08em] shadow-[inset_0_0_0_1.5px_#111] transition-colors hover:bg-st-ink hover:text-st-paper ${ring}`;
export const solid = `inline-flex min-h-[44px] items-center gap-2.5 px-[18px] font-hanson text-[14px] ${ring}`;

// An <img>, <video> or <iframe> that shimmers until it has loaded (or failed).
export function Load({ as: Tag = "img", className = "", onError, ...props }) {
  const [done, setDone] = useState(false);
  const end = () => setDone(true);
  return <Tag {...props} className={`${className} ${done ? "" : "shimmer"}`} ref={(el) => el?.complete && end()}
    onLoad={end} onLoadedData={end} onError={(e) => { end(); onError?.(e); }} />;
}

// Blog posts: "CH 01" for a memoir chapter, else the tag; the date in UTC so server and browser agree.
export const postLabel = (p) => (p.chapter ? `CH ${pad(p.chapter)}` : (p.tag || "post").toUpperCase());
export const postDate = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
