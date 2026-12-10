import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SECS, WORKS, TIMELINE, ABOUT, projects } from "../../data/stadium";
import { ring, Arrow, BACK, NEXT, pad, chip, outline, solid, postLabel, Load } from "./ui";

const ext = (href) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

// Full-screen view for a section (?s=), a selected work (?w=id) or every project (?w=all).
export default function Detail({ shown, go, posts }) {
  if (!shown) return null;
  const s = SECS[shown.sec], w = WORKS[shown.work];
  const label = s ? `SECTION ${s.num} · ${s.kicker}` : w ? `SELECTED WORK ${pad(shown.work + 1)} · ${w.type}` : `ALL WORK · ${pad(projects.length)}`;
  const next = s ? SECS[(shown.sec + 1) % SECS.length] : w && WORKS[(shown.work + 1) % WORKS.length];

  return (
    <div className="grid min-h-full grid-rows-[auto_1fr_auto] gap-[22px] px-5 py-6 st:px-8 st:py-[26px]">
      <div className="fu flex flex-wrap items-center justify-between gap-4">
        <button data-back onClick={() => go({})} className={outline}>
          <Arrow d={BACK} />BACK TO THE STADIUM
        </button>
        <div className="text-[11px] tracking-[.1em]">{label}</div>
      </div>

      {s?.id === "journey" ? <Journey /> : shown.all ? <All /> : s ? (
        <Project key={s.id} num={s.num} big={s.big} body={s.body} tags={s.tags} url={s.url} urlLabel={s.urlLabel} media={s.demo && (s.media || {})} spots={s.spots} aside={s.id === "contact" && <About posts={posts} />}
          art={s.id === "contact" && <Portrait className="aspect-[150/188] w-[min(120px,32vw)] st:hidden" />} />
      ) : (
        <Project key={w.id} num={`W${shown.work + 1}`} big={w.name.toUpperCase()} body={w.body} tags={w.tags} url={w.url} media={{ image: w.image, alt: `${w.name} screenshot` }} />
      )}

      {next ? (
        <div className="fu flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-st-ink pt-[18px]">
          <span className="text-[11px] tracking-[.08em]">UP NEXT — {s ? next.big.replace("\n", " ") : next.name.toUpperCase()}</span>
          <button onClick={() => go(s ? { s: next.id } : { w: next.id })} className={`${solid} bg-st-blue text-st-paper`}>
            NEXT SECTION <Arrow d={NEXT} />
          </button>
        </div>
      ) : <span />}
    </div>
  );
}

// `art` sits beside the number and title (Contact's portrait, on phones).
function Project({ num, big, body, tags, url, urlLabel = "VISIT THE LIVE SITE", media, spots, aside, art }) {
  const [spot, setSpot] = useState(null);
  const pick = (k) => {
    setSpot((x) => (x === k ? null : k));
    // phones: the panel sits under the text
    document.getElementById("live-build")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const parts = spots ? body.split(new RegExp(`(${Object.keys(spots).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`)) : [body];
  return (
    <div className="flex min-h-0 flex-wrap items-stretch gap-10">
      {/* desktop: when the view outgrows the screen, the text waits at the bottom of it instead of below the fold */}
      <div className="fu flex min-w-0 flex-[1.2_1_480px] flex-col justify-end gap-[22px] st:sticky st:bottom-6 st:self-end">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-[22px]">
            <span className="font-archivo text-[72px] font-extralight leading-[.8] text-transparent [-webkit-text-stroke:1.5px_#111] [font-stretch:125%] st:text-[110px]">{num}</span>
            <h2 className="m-0 whitespace-pre-line font-hanson text-[40px] leading-[.9] tracking-[-.02em] st:text-[min(10vh,4.4vw)]">{big}</h2>
          </div>
          {art}
        </div>
        {body && (
          <p className="m-0 max-w-[600px] whitespace-pre-line font-archivo text-base leading-normal">
            {parts.map((t, i) => spots?.[t] ? (
              <button key={i} onClick={() => pick(t)} aria-pressed={spot === t} aria-controls="live-build"
                className={`rounded-sm px-1 font-semibold [box-decoration-break:clone] transition-colors ${spot === t ? "bg-st-ink text-st-paper" : "bg-st-lime hover:bg-st-ink hover:text-st-paper"} ${ring}`}>{t}</button>
            ) : t)}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => typeof t === "string" ? <span key={t} className={chip}>{t}</span> : (
            <a key={t[0]} href={t[1]} {...ext(t[1])} className={`${chip} transition-colors hover:bg-st-ink hover:text-st-paper ${ring}`}>{t[0]} ↗</a>
          ))}
        </div>
        {url && <a href={url} {...ext(url)} className={`${solid} self-start bg-st-ink text-st-paper`}>{urlLabel}<Arrow /></a>}
      </div>
      {media ? <Live key={spot} {...(spot ? spots[spot] : media)} tag={spot} /> : aside}
    </div>
  );
}

// Mounted only while the detail view is open, so its video / embed / image only loads then.
// A missing video falls back to the placeholder. `long` scrolls a full-page screenshot inside the panel.
function Live({ video, embed, image, alt = "", long, phone, bar, tag }) {
  const [failed, setFailed] = useState(false);
  const fill = "absolute inset-0 h-full w-full";
  const tagCls = "pointer-events-none absolute bg-st-ink px-2 py-1 text-[11px] tracking-[.14em] text-[#8E9BFF]";
  if (failed) video = null;
  return (
    <div id="live-build" className={`fu relative flex min-w-0 flex-[1_1_380px] flex-col items-center justify-center gap-2.5 overflow-hidden p-6 text-center text-st-paper ${phone ? "min-h-[560px] bg-st-orange" : long ? "min-h-[440px] bg-st-ink" : "min-h-[320px] bg-st-ink"}`}>
      {video ? <Load as="video" className={`${fill} object-cover`} src={video} autoPlay muted loop playsInline onError={() => setFailed(true)} />
        : embed ? <Load as="iframe" className={`${fill} border-0`} src={embed} title="Live build" loading="lazy" />
        : image && phone ? (
          <div className={`${fill} flex items-center justify-center px-6 pb-6 pt-14`}>
            {/* `bar`: the shot has its own status bar, so the island floats over it and the frame fits the full shot */}
            <div className={`${bar ? "aspect-[390/820]" : "aspect-[390/882]"} h-full max-h-[640px] rounded-[44px] bg-st-ink p-2 shadow-[0_24px_48px_rgba(17,17,17,.35)]`}>
              <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] bg-[#0F0F14]">
                <div className={`flex h-[4.3%] shrink-0 items-center justify-center ${bar ? "absolute inset-x-0 top-0" : ""}`}><span className="h-[58%] w-[30%] rounded-full bg-black" /></div>
                <Load className="min-h-0 w-full flex-1 object-cover object-top" src={image} alt={alt} decoding="async" />
              </div>
            </div>
          </div>
        )
        : image && long ? (
          <div className={`${fill} overflow-y-auto overscroll-contain ${ring} focus-visible:-outline-offset-2`} tabIndex={0} role="region" aria-label={`${alt}, scrollable`}>
            <Load className="block h-auto min-h-full w-full" src={image} alt={alt} decoding="async" />
          </div>
        )
        : image ? <Load className={`${fill} object-cover object-top`} src={image} alt={alt} loading="lazy" decoding="async" />
        : (
          <>
            <span className="text-[11px] tracking-[.14em] text-[#8E9BFF]">LIVE BUILD{tag && ` · ${tag.toUpperCase()}`}</span>
            <span className="font-hanson text-[22px]">The real thing plays here</span>
            <span className="max-w-[300px] text-xs text-st-seat">Screen recording or embedded build, loaded only when this section opens</span>
          </>
        )}
      {(video || embed || image) && <span className={`${tagCls} left-4 top-4`}>LIVE BUILD{tag && ` · ${tag.toUpperCase()}`}</span>}
      {image && long && <span className={`${tagCls} bottom-4 right-4`}>SCROLL ↓</span>}
    </div>
  );
}

// 07 Contact's right-hand panel. /blog is a plain <a>: a full page load brings in the blog's fonts (see _document).
// IMG_8199 crushed to sand: an alpha mask of ink grains, so CSS can recolour it. A mask draws nothing until it
// loads, so it shimmers until then.
const SAND = "/stadium/josh-sand.png";
const mask = { WebkitMaskImage: `url(${SAND})`, maskImage: `url(${SAND})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" };
function Portrait({ className }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const i = new Image();
    i.onload = i.onerror = () => setDone(true);
    i.src = SAND;
    if (i.complete) setDone(true);
  }, []);
  return <div role="img" aria-label="Portrait of Josh" style={done ? mask : undefined}
    className={`shrink-0 ${done ? "bg-st-ink transition-colors duration-500 hover:bg-st-blue" : "shimmer"} ${className}`} />;
}

// Wide screens: bio across the top, then What I do + Elsewhere beside Writing, so it all fits one screen.
function About({ posts = [] }) {
  const label = "mb-3 text-[11px] font-bold tracking-[.16em] text-[#4A4A46]";
  return (
    <div className="fu grid min-w-0 flex-[1_1_640px] content-end gap-x-8 gap-y-6 st:grid-cols-2">
      <section className="flex flex-wrap items-end gap-x-6 gap-y-4 st:col-span-2">
        {/* phones show it up beside SAY HELLO instead */}
        <Portrait className="hidden h-[188px] w-[150px] st:block" />
        <div className="min-w-0 flex-[1_1_300px]">
          <h3 className={label}>ABOUT</h3>
          <p className="m-0 max-w-[600px] font-archivo text-base leading-normal">{ABOUT.bio}</p>
        </div>
      </section>
      <div className="flex min-w-0 flex-col gap-6">
        <section>
          <h3 className={label}>WHAT I DO</h3>
          <ul>
            {ABOUT.services.map(([name, tools]) => (
              <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-[1.5px] border-st-ink py-2">
                <span className="font-hanson text-[14px]">{name}</span>
                <span className="text-[11px] tracking-[.04em] text-[#4A4A46]">{tools}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className={label}>ELSEWHERE</h3>
          <div className="flex flex-wrap gap-2">
            {ABOUT.elsewhere.map(([t, href]) => (
              <a key={t} href={href} {...ext(href)} className={`${chip} transition-colors hover:bg-st-ink hover:text-st-paper ${ring}`}>{t} ↗</a>
            ))}
          </div>
        </section>
      </div>
      {posts.length > 0 && (
        <section className="min-w-0">
          <h3 className={`${label} flex justify-between`}>
            WRITING
            <Link href="/blog" className={`transition-colors hover:text-st-blue ${ring}`}>ALL {posts.length} ↗</Link>
          </h3>
          <ul>
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} title={p.title} className={`flex items-baseline gap-2.5 border-t-[1.5px] border-st-ink py-1.5 transition-colors hover:text-st-blue ${ring}`}>
                  <span className="w-11 shrink-0 text-[10px] tracking-[.08em] text-[#4A4A46]">{postLabel(p)}</span>
                  <span className="truncate font-archivo text-sm">{p.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function All() {
  return (
    <div className="fu min-h-0">
      <h2 className="m-0 mb-6 font-hanson text-[40px] leading-[.9] st:text-[min(10vh,4.4vw)]">ALL WORK</h2>
      <ul className="grid gap-x-10 st:grid-cols-2">
        {projects.map((p, i) => (
          <li key={p.id}>
            <a href={p.url} {...ext(p.url)} className={`grid grid-cols-[32px_minmax(0,1fr)_auto] items-baseline gap-4 border-t-[1.5px] border-st-ink py-3 transition-colors hover:text-st-blue ${ring}`}>
              <span className="text-[11px]">{pad(i + 1)}</span>
              <span className="font-hanson text-lg">{p.title}</span>
              <span className="text-[11px] tracking-[.06em]">{p.category.toUpperCase()} ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Phones: a dashed path through the stops' dots, down each stop's side and across the gap to the next, with an arrow
// after the last. Measured from layout offsets, which GSAP's from-transforms don't touch, and redrawn on resize.
function usePath(list) {
  const [path, setPath] = useState(null);
  useEffect(() => {
    const el = list.current;
    const draw = () => {
      const pts = [...el.querySelectorAll(".stop")].map((s) => {
        const o = s.querySelector("[data-dot]");
        return { x: s.offsetLeft + o.offsetLeft + o.offsetWidth / 2, y: s.offsetTop + o.offsetTop + o.offsetHeight / 2, b: s.offsetTop + s.offsetHeight };
      });
      let d = `M${pts[0].x},${pts[0].y}`;
      pts.slice(0, -1).forEach((a, i) => {
        const z = pts[i + 1], k = (z.y - a.b) * 0.7;
        d += `L${a.x},${a.b}C${a.x},${a.b + k} ${z.x},${z.y - k} ${z.x},${z.y}`;
      });
      const e = pts.at(-1), y = e.b + 24;
      setPath({ d: `${d}L${e.x},${y}`, arrow: `M${e.x - 6},${y - 9}L${e.x},${y}L${e.x + 6},${y - 9}` });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [list]);
  return path;
}

function Journey() {
  const list = useRef();
  const path = usePath(list);
  return (
    <div className="flex min-h-0 flex-col gap-[18px]">
      <div className="fu flex flex-col gap-3.5">
        <div className="text-[11px] font-bold tracking-[.16em] text-[#4A4A46]">EXPERIENCE</div>
        <h2 className="m-0 font-hanson text-[40px] leading-[.95] tracking-[-.02em] st:text-[min(8vh,64px)]">A little context.</h2>
        <p className="m-0 max-w-[620px] font-archivo text-lg leading-normal text-[#3A3A36]">
          Telecom engineer by degree, product designer and engineer by choice. From signals to software, and lately to places people walk through.
        </p>
      </div>

      <div ref={list} className="relative flex shrink-0 flex-col gap-16 pb-8 st:block st:h-[470px] st:pb-0">
        <div className="absolute inset-0 hidden st:block">
          <svg viewBox="0 0 1000 470" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
            <path d="M0,300 C25,280 40,268 60,262 C120,248 190,240 250,232 C320,222 380,210 440,190 C510,166 570,150 630,130 C700,106 760,78 820,50 C880,26 940,18 985,14" fill="none" stroke="#3D4BFF" strokeWidth="1.6" strokeDasharray="6 7" vectorEffect="non-scaling-stroke" />
            <path d="M975,6 L987,14 L975,22" fill="none" stroke="#3D4BFF" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* slides away to draw the path in (transform only, keeps the dashes) */}
          <div className="tl-cover absolute -inset-3 origin-right bg-st-paper motion-reduce:hidden" />
        </div>

        <div className="note absolute left-[8%] top-[70px] hidden w-[210px] text-center st:block">
          <div className="-rotate-[5deg] font-caveat text-[25px] font-medium leading-[1.05] text-st-blue">somewhere here, signals became software.</div>
          <svg width="60" height="76" viewBox="0 0 60 76" fill="none" stroke="#3D4BFF" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className="ml-[70px] mt-1.5 block">
            <path d="M30 4C10 18 8 46 34 66" /><path d="M22 64l12 3 1-12" />
          </svg>
        </div>

        {path && (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible st:hidden">
            <path d={path.d} fill="none" stroke="#3D4BFF" strokeWidth="1.6" strokeDasharray="6 7" />
            <path d={path.arrow} fill="none" stroke="#3D4BFF" strokeWidth="1.6" />
          </svg>
        )}
        {/* shrinks downwards to draw the path in as the phone view rides down */}
        <div className="tl-cover-m absolute inset-0 origin-bottom bg-st-paper motion-reduce:hidden st:hidden" />

        {TIMELINE.map((s, i) => {
          const r = i % 2; // phones: every other stop sits on the right, so the path swings side to side
          return (
            <div key={s.name} style={{ "--l": s.l, "--t": `${s.t}px` }}
              className={`stop relative st:absolute st:left-[var(--l)] st:top-[var(--t)] st:block st:p-0 st:text-left ${r ? "flex justify-end pr-7 text-right" : "pl-7"}`}>
              {s.live ? (
                <span data-dot className={`absolute top-1 h-[18px] w-[18px] st:-left-[9px] st:-top-[9px] ${r ? "right-0 st:right-auto" : "left-0"}`}>
                  <span className="absolute inset-0 animate-ping rounded-full bg-st-orange opacity-60" />
                  <span className="absolute inset-0 rounded-full bg-st-orange" />
                </span>
              ) : (
                <span data-dot className={`absolute top-1 h-3.5 w-3.5 rounded-full st:-left-[7px] st:-top-[7px] ${r ? "right-0 st:right-auto" : "left-0"} ${s.first ? "bg-st-ink" : "bg-st-blue"}`} />
              )}
              <div className={`flex w-[240px] flex-col gap-[5px] st:absolute st:-left-[18px] st:top-[22px] st:w-[200px] st:items-start ${r ? "items-end" : "items-start"}`}>
                {s.live ? (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-st-ink">
                    <svg width="32" height="24" viewBox="0 0 34 26" aria-hidden="true"><ellipse cx="17" cy="13" rx="15" ry="11" fill="none" stroke="#FF6A1A" strokeWidth="2" strokeDasharray="2 3" /><rect x="11" y="9" width="12" height="8" fill="none" stroke="#F3F1EC" strokeWidth="1.6" /></svg>
                  </div>
                ) : (
                  <div className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-full text-[10px] text-[#4A4A46] ${s.logo ? "bg-white p-2.5 shadow-[inset_0_0_0_1px_#E4E1D9]" : "bg-[#E4E1D9]"}`}>
                    {s.logo ? <Load src={s.logo} alt={`${s.name} logo`} className="h-full w-full object-contain" /> : "Logo"}
                  </div>
                )}
                <div className="mt-1.5 font-hanson text-[17px] leading-tight">{s.name}</div>
                <div className="font-archivo text-sm text-[#3A3A36]">{s.role}</div>
                <div className="text-xs text-[#4A4A46]">{s.dates}</div>
                {s.url && <a href={s.url} {...ext(s.url)} className={`${chip} mt-1 transition-colors hover:bg-st-ink hover:text-st-paper ${ring}`}>{s.urlLabel} ↗</a>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
