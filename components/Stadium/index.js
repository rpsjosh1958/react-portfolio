import { forwardRef, memo, useEffect, useMemo, useRef, useState } from "react";
import Router, { useRouter } from "next/router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import C from "../../styles/tokens";
import { SECS, CARDS, THEMES, WORKS, LINKS, projects } from "../../data/stadium";
import Detail from "./Detail";
import { ring, Arrow } from "./ui";
import NowPlaying from "./NowPlaying";
import Rps from "./Rps";

gsap.registerPlugin(useGSAP);

// Bowl geometry, ported as-is from the design reference: a 640×520 box, 7 sections, 4 rows of seats.
const N = SECS.length, STEP = 360 / N;
const CX = 320, CY = 260, RX = 300, RY = 230, D = Math.PI / 180;
const pt = (a, r) => [CX + RX * r * Math.cos(a), CY + RY * r * Math.sin(a)];
const span = (i) => { const c = (-90 + i * STEP) * D, h = (STEP / 2 - 2) * D; return [c - h, c + h, c]; };
const ROWS = [[0.7, 8], [0.79, 9], [0.88, 10], [0.97, 11]].map(([r, n]) => [r, Math.round((n * 8) / N)]);
const SEATS = [];
SECS.forEach((_, i) => {
  const [a0, a1] = span(i);
  ROWS.forEach(([r, n], ri) => {
    for (let k = 0; k < n; k++) {
      const a = a0 + ((a1 - a0) * (k + 0.5)) / n, p = pt(a, r);
      const frac = ((((a / D + 90 + STEP / 2) % 360) + 360) % 360) / 360;
      SEATS.push({ sec: i, x: +p[0].toFixed(1), y: +p[1].toFixed(1), taken: (k * 7 + ri * 3 + i * 5) % 11 === 0,
        td: +(((k + 0.5) / n) * 0.12 + ri * 0.03).toFixed(3), // hover ripple: position, then row
        w: 2.4 + frac * 2.6 + ri * 0.05 }); // wave start: angle round the bowl
    }
  });
});
const CLIP = SECS.map((_, i) => {
  const [a0, a1] = span(i), pts = [];
  for (let k = 0; k <= 6; k++) pts.push(pt(a0 + ((a1 - a0) * k) / 6, 0.63));
  for (let k = 6; k >= 0; k--) pts.push(pt(a0 + ((a1 - a0) * k) / 6, 1.04));
  return "polygon(" + pts.map((p) => ((p[0] / 640) * 100).toFixed(2) + "% " + ((p[1] / 520) * 100).toFixed(2) + "%").join(", ") + ")";
});
const HOME = [CX, CY + 125]; // where YOU stands when nothing is hovered
const ZOOM = 2.6;
const JOURNEY = SECS.findIndex((s) => s.id === "journey");

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = (e) => e.pointerType === "mouse";
const go = (query) => Router.push({ pathname: "/", query }, undefined, { shallow: true, scroll: false });
const parse = ({ s, w }) => {
  const si = SECS.findIndex((x) => x.id === s);
  if (si >= 0) return { sec: si };
  if (w === "all") return { all: true };
  const wi = WORKS.findIndex((x) => x.id === w);
  return wi >= 0 ? { work: wi } : null;
};

const accra = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Accra", hour: "2-digit", minute: "2-digit" });
function Clock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () => setT(accra());
    tick();
    const iv = setInterval(tick, 15000);
    return () => clearInterval(iv);
  }, []);
  return t;
}

const Chip = ({ color }) => (
  <svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true" className="transition-colors duration-500" style={{ color }}>
    <rect x="1" y="1" width="32" height="24" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M1 9h10M1 17h10M23 9h10M23 17h10M11 1v24M23 1v24" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);
const FlipIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
  </svg>
);

// The RPS ART mark (public/images/LOADERLOGO.svg), framed tight to its letters: the ME card and the splash.
const RPS = [
  "M518.34,1286.06l-188.62-343.28h200.24c16.09,0,29.64-5.5,40.67-16.54,11.02-11.02,16.54-24.58,16.54-40.67s-5.52-29.64-16.54-40.67c-11.03-11.02-24.58-16.54-40.67-16.54H243.89v457.7h-114.43v-572.13h400.49c47.67,0,88.19,16.69,121.58,50.06,33.37,33.38,50.06,73.9,50.06,121.58s-16.69,88.21-50.06,121.58-73.9,50.06-121.58,50.06h-25.03l126.94,228.85h-113.53Z",
  "M829.35,1286.06h-114.43v-572.13h400.49c47.67,0,88.19,16.69,121.58,50.06,33.37,33.38,50.06,73.9,50.06,121.58s-16.69,88.21-50.06,121.58c-33.38,33.38-73.9,50.06-121.58,50.06h-219.29v-114.43h219.29c16.09,0,29.64-5.5,40.67-16.54s16.54-24.58,16.54-40.67-5.52-29.64-16.54-40.67c-11.03-11.02-24.58-16.54-40.67-16.54h-286.06v457.7Z",
  "M1698.89,1286.06h-686.55v-114.43h686.55c16.09,0,29.64-5.5,40.67-16.54s16.54-24.58,16.54-40.67-5.52-29.64-16.54-40.67c-11.03-11.02-24.58-16.54-40.67-16.54h-228.85c-47.69,0-88.21-16.68-121.58-50.06-33.38-33.37-50.06-73.89-50.06-121.58s16.68-88.19,50.06-121.58c33.37-33.37,73.89-50.06,121.58-50.06h343.28v114.43h-343.28c-16.09,0-29.65,5.52-40.67,16.54s-16.54,24.58-16.54,40.67,5.5,29.65,16.54,40.67c11.02,11.03,24.58,16.54,40.67,16.54h228.85c47.67,0,88.19,16.69,121.58,50.06,33.37,33.38,50.06,73.9,50.06,121.58s-16.69,88.21-50.06,121.58c-33.38,33.38-73.9,50.06-121.58,50.06Z",
  "M1586.85,1399l40.5-85.06,40.5,85.06h-18.23l-22.28-46.58-22.28,46.58h-18.23Z",
  "M1745.57,1432.84l-45.3-82.45h28.35c2.28,0,4.2-.78,5.76-2.34s2.34-3.48,2.34-5.76-.78-4.2-2.34-5.76c-1.56-1.56-3.48-2.34-5.76-2.34h-40.5v64.81h-16.2v-81.01h56.71c6.75,0,12.49,2.36,17.21,7.09,4.73,4.73,7.09,10.46,7.09,17.21s-2.36,12.49-7.09,17.21c-4.73,4.73-10.46,7.09-17.21,7.09h-3.54l36.75,66.25h-16.25Z",
  "M1804.94,1334.19v64.81h-16.2v-64.81h-32.4v-16.2h81.01v16.2h-32.4Z",
];
const RpsMark = (props) => (
  <svg viewBox="120 705 1725 735" aria-hidden="true" {...props}>{RPS.map((d) => <path key={d} d={d} />)}</svg>
);

const ICONS = [
  ["GitHub", LINKS.github, <svg key="g" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" /></svg>],
  ["LinkedIn", LINKS.linkedin, <svg key="l" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4z" /></svg>],
  ["X (Twitter)", LINKS.x, <svg key="x" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.3L6.3 22H3.2l7.3-8.4L1 2h6.4l4.4 5.8zm-1.1 18h1.7L6.3 3.9H4.5z" /></svg>],
  ["Email", LINKS.email, <svg key="e" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>],
  ["Download CV", LINKS.cv, <svg key="c" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M12 11v6M9 14l3 3 3-3" /></svg>],
];

// Seats, hit wedges, labels and YOU. Rendered once: hover, ripple and wave all run through GSAP, never React.
const Bowl = memo(function Bowl({ enter, leave, open }) {
  return (
    <>
      {SEATS.map((s, i) => (
        <i key={i} data-s={s.sec} data-td={s.td} data-c={s.taken ? C.ink : C.seat}
          className="absolute -ml-[3.5px] -mt-[3.5px] h-[7px] w-[7px] rounded-full bg-current"
          style={{ left: s.x, top: s.y, color: s.taken ? C.ink : C.seat }} />
      ))}
      {SECS.map((c, i) => (
        <button key={c.id} aria-label={`Section ${c.num}: ${c.big.replace("\n", " ")}`}
          className="absolute inset-0 cursor-pointer outline-none focus-visible:bg-st-blue/[.12]" style={{ clipPath: CLIP[i] }}
          onClick={() => open(i)} onPointerEnter={(e) => mouse(e) && enter(i)} onPointerLeave={leave} onFocus={() => enter(i)} onBlur={leave} />
      ))}
      {SECS.map((c, i) => {
        const [x, y] = pt(span(i)[2], 1.15);
        return (
          <button key={c.id} tabIndex={-1} aria-hidden="true" data-lb={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap p-2 text-[22px] font-bold tracking-[.08em] transition-colors duration-200 hover:text-st-blue st:text-[11px]"
            style={{ left: x, top: y }} onClick={() => open(i)} onPointerEnter={(e) => mouse(e) && enter(i)} onPointerLeave={leave}>
            {c.num}<span className="hidden st:inline"> {c.short}</span>
          </button>
        );
      })}
      <div className="av pointer-events-none absolute hidden st:block" style={{ left: HOME[0], top: HOME[1] }}>
        <div className="-translate-x-1/2 -translate-y-full">
          <div className="av-bob flex flex-col items-center gap-[3px]">
            <div className="bg-st-ink px-1.5 py-0.5 text-[9px] font-bold tracking-[.1em] text-st-paper">YOU</div>
            <div className="h-3.5 w-3.5 rounded-full bg-st-blue shadow-[0_0_0_4px_rgba(61,75,255,.2)]" />
          </div>
        </div>
      </div>
    </>
  );
});

const Motif = ({ c }) =>
  c.logos ? (
    // the client's own marks; `tile` puts them on white so they keep their real colours on a dark pass
    <span className={`flex items-center gap-1.5 ${c.tile ? "rounded-[5px] bg-white px-2 py-1" : ""}`} aria-hidden="true">
      {c.logos.map(([src, h]) => <img key={src} src={src} alt="" style={{ height: h }} />)}
    </span>
  ) : c.motif === "rps" ? (
    <RpsMark width="70" height="30" fill={c.ink} />
  ) : c.motif === "bars" ? (
    <div className="h-[22px] w-[54px]" aria-hidden="true"
      style={{ background: `repeating-linear-gradient(90deg, ${c.ink} 0 2px, transparent 2px 4px, ${c.ink} 4px 5px, transparent 5px 8px)` }} />
  ) : c.motif === "lit" ? (
    // Literally's "lit." mark (rebus-game/assets/brand/lit.svg), letters in ink, the dot in accent
    <svg width="34" height="34" viewBox="80 85 340 330" aria-hidden="true">
      <g fill={c.ink}>
        <path d="M84.49,89.46h39.19v316.18h-39.19V89.46Z" />
        <path d="M182.23,129.54c.45,13.36-9.35,24.05-24.94,24.05-13.81,0-23.6-10.69-23.6-24.05s10.24-24.49,24.49-24.49,24.05,10.69,24.05,24.49ZM138.58,405.64v-215.54h39.19v215.54h-39.19Z" />
        <path d="M262.99,128.2v61.9h56.11v29.84h-56.11v116.23c0,26.72,7.57,41.86,29.39,41.86,10.24,0,17.81-1.34,22.71-2.67l1.78,29.39c-7.57,3.12-19.59,5.34-34.74,5.34-18.26,0-32.95-5.79-42.31-16.48-11.13-11.58-15.14-30.73-15.14-56.11v-117.57h-33.4v-29.84h33.4v-51.66l38.3-10.24Z" />
      </g>
      <path d="M338.5,369.77c0-23.94,16.18-40.77,38.83-40.77s38.18,16.83,38.18,40.77-14.88,40.77-38.83,40.77c-22.65,0-38.18-17.47-38.18-40.77Z" fill={c.accent} />
    </svg>
  ) : (
    <svg width="44" height="30" viewBox="0 0 44 30" aria-hidden="true" style={{ color: c.accent }}>
      <ellipse cx="22" cy="15" rx="20" ry="13" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" />
      <rect x="15" y="10" width="14" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );

const faceCls = "absolute inset-0 overflow-hidden rounded-xl shadow-[0_22px_44px_rgba(17,17,17,.3)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";
const flipCls = `inline-flex min-h-[26px] items-center gap-[5px] rounded-full bg-[rgba(127,127,127,.18)] px-2 text-[9px] font-bold tracking-[.1em] ${ring}`;

// The business card: a 10×6 tile face that sweeps between colourways, and SELECTED WORKS on the back.
const Card = memo(forwardRef(function Card({ hover, flipped, setFlipped, paused }, ref) {
  const [theme, setTheme] = useState(0);
  const tiles = useRef(), face = useRef(), sweeps = useRef(0), idle = useRef(), shownHover = useRef(hover);
  idle.current = !paused && hover < 0 && !flipped;

  useEffect(() => {
    let t;
    const cycle = () => {
      t = setTimeout(() => { idle.current && setTheme((x) => (x + 1) % THEMES.length); cycle(); }, 4500 + Math.random() * 3500);
    };
    cycle();
    return () => clearTimeout(t);
  }, []);

  // warm the logo cache so the first hover doesn't pop them in
  useEffect(() => Object.values(CARDS).flatMap((x) => x.logos || []).forEach(([src]) => { new Image().src = src; }), []);

  const c = hover >= 0 ? CARDS[SECS[hover].id] : THEMES[theme];
  useGSAP(() => {
    if (!sweeps.current++) return; // first paint already matches
    const rm = reduced();
    gsap.to(tiles.current.children, { backgroundColor: c.bg, duration: rm ? 0 : 0.35, ease: "power1.out", overwrite: true,
      stagger: rm ? 0 : { grid: [6, 10], from: sweeps.current % 2 ? "start" : "end", amount: 0.45 } });
    // A new colourway only recolours the text (CSS transition); new words (a section's pass) fade in.
    if (shownHover.current === hover) return;
    shownHover.current = hover;
    rm || gsap.fromTo(face.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay: 0.15, ease: "power1.out", overwrite: true });
  }, { dependencies: [c] });

  const flip = () => setFlipped((f) => !f);
  return (
    // mouse: hover flips it; touch: a tap anywhere but its buttons
    <div ref={ref} data-in="card" className="relative z-[3] h-[190px] w-[320px] [perspective:1000px] st:absolute st:left-1/2 st:top-1/2 st:-ml-[160px] st:-mt-[95px]"
      onPointerEnter={(e) => mouse(e) && setFlipped(true)} onPointerLeave={(e) => mouse(e) && setFlipped(false)}
      onPointerUp={(e) => !mouse(e) && !e.target.closest("button") && flip()}>
      <div className={`relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(.3,.7,.2,1)] [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
        <div className={faceCls} inert={flipped ? "" : undefined}>
          <div ref={tiles} aria-hidden="true" className="absolute inset-0 grid grid-cols-10 grid-rows-6">
            {Array.from({ length: 60 }, (_, i) => <div key={i} style={{ backgroundColor: THEMES[0].bg }} />)}
          </div>
          <div ref={face} className="absolute inset-0 flex flex-col justify-between px-[18px] py-[15px] transition-colors duration-500" style={{ color: c.ink }}>
            {hover < 0 ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-[7px]"><span className="h-2.5 w-2.5 transition-colors duration-500" style={{ backgroundColor: c.accent }} /><span className="font-hanson text-[13px]">RPS</span></div>
                  <span className="text-[9px] font-bold tracking-[.1em]">ACCRA <Clock /> GMT</span>
                </div>
                <div className="flex flex-col gap-[7px]">
                  <div className="font-hanson text-[21px] leading-[.92] tracking-[-.02em]">JOSH GIDEON<br />TETTEH</div>
                  <div className="text-[9px] font-medium leading-normal tracking-[.06em]">PRODUCT DESIGNER · SOFTWARE ENGINEER · FRONTEND DEV</div>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-[9px] font-bold tracking-[.08em]">3+ YRS · 20+ PROJECTS</span>
                  <button className={flipCls} onClick={flip} aria-label="Flip card to see selected works"><FlipIcon />FLIP</button>
                  <Chip color={c.accent} />
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2.5">
                  <span className="text-[9px] font-bold tracking-[.12em]" style={{ color: c.accent }}>{c.label}</span>
                  <Motif c={c} />
                </div>
                <div className="flex flex-col gap-[7px]">
                  <div className="whitespace-pre-line font-hanson text-[23px] leading-[.9] tracking-[-.02em]">{c.title}</div>
                  <div className="text-[9px] font-medium leading-normal tracking-[.06em]">{c.sub}</div>
                </div>
                <div className="flex items-center justify-between border-t pt-2 text-[9px] font-bold tracking-[.1em]" style={{ borderColor: c.accent }}>
                  <span>{c.fL}</span><span>CLICK SEATS TO OPEN</span><span>{c.fR}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className={`${faceCls} flex flex-col gap-2 bg-st-ink px-3.5 py-3 text-st-paper [transform:rotateY(180deg)]`} inert={flipped ? undefined : ""}>
          <div className="flex items-center justify-between text-[9px] font-bold tracking-[.12em]">
            <span>SELECTED WORKS <span className="text-st-orange">({String(WORKS.length).padStart(2, "0")})</span></span>
            <span className="flex items-center gap-2">
              <button onClick={() => go({ w: "all" })} className={`tracking-[.12em] text-st-orange ${ring}`}>ALL {projects.length} ↗</button>
              <button onClick={flip} className={flipCls} aria-label="Flip card back"><FlipIcon /></button>
            </span>
          </div>
          {/* rows split what's left of the card, and each name stays on one line, so a long one can't push the grid off it */}
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-1.5">
            {WORKS.map((w) => (
              <button key={w.id} onClick={() => go({ w: w.id })}
                className="group flex min-w-0 flex-col items-start justify-center gap-1 rounded-md bg-[#1C1C1F] px-2 text-left transition-colors duration-200 hover:bg-st-orange hover:text-st-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-st-orange">
                <span className="max-w-full truncate font-hanson text-[11px] leading-tight">{w.name}</span>
                <span className="max-w-full truncate text-[8.5px] leading-tight tracking-[.08em] text-[#B8B5AD] group-hover:text-st-ink">{w.type}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}));

export default function Stadium({ posts }) {
  const router = useRouter();
  const root = useRef(), zoomBox = useRef(), card = useRef(), overlay = useRef();
  const tl = useRef(), cur = useRef(-1), leaving = useRef(), pending = useRef(null), ride = useRef(), splash = useRef(), lift = useRef();
  const [hover, setHover] = useState(-1);
  const [flipped, setFlipped] = useState(false);
  const [shown, setShown] = useState(null); // what the detail view renders: { sec } | { work } | { all }
  const shownRef = useRef(shown);
  shownRef.current = shown;

  // Ambient loops: YOU bobs, and a Mexican wave laps the bowl every 9s as one repeating timeline.
  const { contextSafe } = useGSAP(() => {
    // Intro, on a full page load (_document hid the pieces, and skips it under reduced motion): the name slides up, the rest of the header drops in,
    // the lights come on round the bowl, the card is dealt onto the pitch. Opacity only on anything the wave, hover
    // or zoom also moves, so they never fight.
    const html = document.documentElement;
    window.stLive = true; // _document's fallback stands down
    let intro;
    if (html.classList.contains("st-intro")) {
      html.classList.remove("st-intro"); // the from()s below take over, before the next paint
      intro = gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-in=word]", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.09 })
        .from("[data-in=top]", { autoAlpha: 0, y: -10, duration: 0.6, stagger: 0.08 }, 0.2)
        .from("[data-s]", { autoAlpha: 0, duration: 0.3, stagger: (i) => ((SEATS[i].w - 2.4) / 2.8) * 0.9 }, 0.1)
        .from("[data-lb]", { autoAlpha: 0, duration: 0.4, stagger: 0.9 / N }, 0.25)
        .from(card.current, { autoAlpha: 0, yPercent: 35, rotationX: -55, transformPerspective: 900, duration: 1, ease: "expo.out" }, 0.4)
        .from("[data-in=bottom]", { autoAlpha: 0, y: 14, duration: 0.6, stagger: 0.08 }, 0.6)
        .from(".av, [data-in=fade]", { autoAlpha: 0, duration: 0.6 }, 0.9);
    }
    // The splash (once a session, see _document) plays its own CSS from the first paint. Once the app is live and
    // that has had ~1.3s, it lifts away and the intro plays as it rises. A tap or any key lifts it straight away.
    if (html.classList.contains("st-splash")) {
      const t = gsap.timeline({ paused: true })
        // the curtain's bottom edge rises (a clip, not a move: moving it would count as a layout shift)
        .fromTo(splash.current, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut", onComplete: () => html.classList.remove("st-splash") })
        .to(".sp-in", { autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 0.15);
      if (intro) t.add(intro, 0.25);
      const go = () => { hold.kill(); lift.current = null; t.play(); };
      const hold = gsap.delayedCall(Math.max(0, 1.3 - performance.now() / 1000), go);
      lift.current = go;
      addEventListener("keydown", () => lift.current?.(), { once: true });
    }
    if (reduced()) return;
    gsap.to(".av-bob", { y: -4, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const wave = gsap.timeline({ repeat: -1 });
    gsap.utils.toArray("[data-s]", root.current).forEach((el, i) =>
      wave.to(el, { y: -7, color: C.blue, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, SEATS[i].w));
    wave.set({}, {}, 9);
  }, { scope: root });

  // Hover: the section's seats ripple to ink at 1.6×, its label lights up and YOU walks over.
  // The wave only touches y + color and hover only scale + backgroundColor, so they never fight.
  const api = useMemo(() => {
    const seats = (i) => `[data-s="${i}"]`;
    // One live tween per section, killed outright before the next: overwrite:"auto" misses staggered seats
    // that haven't started yet, which then fire after the reset and stay stuck at 1.6×.
    const tw = [];
    const seat = (i, vars) => { tw[i]?.kill(); tw[i] = gsap.to(seats(i), vars); };
    const unseat = (i) => i >= 0 && seat(i, { scale: 1, backgroundColor: (k, el) => el.dataset.c, duration: reduced() ? 0 : 0.3, clearProps: "backgroundColor" });
    const mark = (i) => gsap.utils.toArray("[data-lb]", root.current).forEach((l, k) => l.classList.toggle("text-st-blue", k === i));
    const walk = (i) => {
      const [x, y] = i >= 0 ? pt(span(i)[2], 0.58) : HOME;
      gsap.to(".av", { x: x - HOME[0], y: y - HOME[1], duration: reduced() ? 0 : 0.8, ease: "power2.inOut", overwrite: "auto" });
    };
    const enter = contextSafe((i) => {
      leaving.current?.kill();
      if (cur.current === i) return;
      const rm = reduced();
      unseat(cur.current);
      cur.current = i;
      setHover(i);
      mark(i);
      walk(i);
      seat(i, { scale: 1.6, backgroundColor: C.ink, duration: rm ? 0 : 0.45, ease: "back.out(3)", stagger: rm ? 0 : (k, el) => +el.dataset.td });
    });
    const reset = contextSafe(() => { unseat(cur.current); cur.current = -1; setHover(-1); mark(-1); walk(-1); });
    // The delay lets wedge → label moves stay lit. While a view is open the bowl goes inert (which blurs the
    // focused wedge); keep the opened section lit until the close timeline resets it.
    const leave = contextSafe(() => { if (!shownRef.current) leaving.current = gsap.delayedCall(0.06, reset); });
    return { enter, leave, reset, open: (i) => go({ s: SECS[i].id }) };
  }, [contextSafe]);

  // URL → screen. Closing (or moving to another section) plays the open timeline backwards first.
  const sel = parse(router.query), key = JSON.stringify(sel);
  useEffect(() => {
    pending.current = sel;
    const now = shownRef.current;
    if (JSON.stringify(now) === key) return void tl.current?.timeScale(1).play(); // came back mid-close
    if (!now || !tl.current) return void setShown(sel);
    ride.current?.kill();
    tl.current.eventCallback("onReverseComplete", () => { api.reset(); setShown(pending.current); }).timeScale(2).reverse();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // Open: zoom the camera into the section, then flow into the detail view, as one timeline.
  useGSAP(() => {
    ride.current?.kill();
    if (!shown) return;
    const rm = reduced(), t = gsap.timeline();
    tl.current?.revert(); // the detail DOM is reused between sections: clear the last timeline's hidden from-states
    tl.current = t;
    if (shown.sec >= 0) {
      api.enter(shown.sec);
      if (!rm) {
        const [x, y] = pt(span(shown.sec)[2], 0.84);
        t.to(innerWidth >= 760 ? [zoomBox.current, card.current] : zoomBox.current,
          { x: (CX - x) * ZOOM, y: (CY - y) * ZOOM, scale: ZOOM, duration: 0.9, ease: "expo.inOut" });
      }
    }
    t.to(overlay.current, { autoAlpha: 1, duration: rm ? 0.2 : 0.35, onComplete: () => overlay.current.querySelector("[data-back]").focus({ preventScroll: true }) },
      t.duration() ? "-=0.3" : 0);
    if (rm) return;
    t.from(".fu", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.06, ease: "power3.out" }, "<");
    if (shown.sec === JOURNEY) {
      t.fromTo(".tl-cover", { scaleX: 1 }, { scaleX: 0, duration: 1.3, ease: "power2.inOut" }, "<0.1")
        .from(".stop", { autoAlpha: 0, y: 16, duration: 0.5, stagger: innerWidth < 760 ? 0.3 : 0.2, ease: "power3.out" }, "<0.25");
      const stops = t.recent().startTime();
      t.from(".note", { autoAlpha: 0, y: 8, duration: 0.6 }, "-=0.2");
      // Phones: the stops stack below the fold, so ride down the journey as they trickle in, then back up.
      // Its own timeline, so closing doesn't replay it.
      if (innerWidth < 760) {
        const o = overlay.current;
        t.fromTo(".tl-cover-m", { scaleY: 1 }, { scaleY: 0, duration: 1.8, ease: "power2.inOut" }, stops); // draws the path in step with the ride
        ride.current = gsap.timeline({ delay: stops })
          .to(o, { scrollTop: () => o.scrollHeight - o.clientHeight, duration: 1.8, ease: "power2.inOut" })
          .to(o, { scrollTop: 0, duration: 1.2, ease: "power2.inOut" }, "+=0.7");
      }
    }
  }, { dependencies: [shown], scope: root });

  // A touch or a wheel hands the scroll back from the ride.
  useEffect(() => {
    const o = overlay.current, stop = () => ride.current?.kill();
    o.addEventListener("touchstart", stop, { passive: true });
    o.addEventListener("wheel", stop, { passive: true });
    return () => { o.removeEventListener("touchstart", stop); o.removeEventListener("wheel", stop); };
  }, []);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e) => e.key === "Escape" && go({});
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [shown]);

  return (
    <div ref={root} className="relative min-h-screen overflow-x-hidden bg-st-paper font-jbmono text-st-ink st:h-screen st:min-h-[760px] st:overflow-hidden">
      <div inert={shown ? "" : undefined} className="flex min-h-[100svh] flex-col st:block st:min-h-0">
        <header className="relative z-[4] flex flex-wrap items-start justify-between gap-4 px-5 pt-6 st:absolute st:inset-x-0 st:top-0 st:px-8 st:pt-[26px]">
          <div>
            <div className="flex items-center gap-2.5">
              {/* each word slides up out of its own clip line in the intro */}
              <h1 className="m-0 font-hanson text-[20px] tracking-[-.01em]">
                <span className="inline-block overflow-hidden pt-px align-bottom"><span data-in="word" className="inline-block">JOSH</span></span>{" "}
                <span className="inline-block overflow-hidden pt-px align-bottom"><span data-in="word" className="inline-block">TETTEH</span></span>
              </h1>
              <Rps />
            </div>
            <div className="mt-1.5 text-[11px] tracking-[.08em]">PRODUCT DESIGNER + ENGINEER · ACCRA, GH · <span className="font-bold text-st-blue"><Clock /> GMT</span></div>
          </div>
          <nav data-in="top" aria-label="Links" className="relative flex items-center gap-2 max-[359px]:gap-1 laptop:gap-2.5">
            {ICONS.map(([label, href, icon]) => (
              <a key={label} href={href} aria-label={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : href === LINKS.cv ? { download: "Josh-Tetteh-CV.pdf" } : {})}
                className={`inline-flex h-[42px] w-[42px] items-center justify-center rounded-full shadow-[inset_0_0_0_1.5px_#111] transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 hover:bg-st-ink hover:text-st-paper ${ring}`}>
                {icon}
              </a>
            ))}
            <NowPlaying />
          </nav>
        </header>

        {/* phones: the extra top room keeps the now-playing tag clear of the 01, without shifting the bowl when a song starts */}
        <div className="relative flex flex-1 flex-col items-center justify-center gap-8 pb-8 pt-[52px] st:absolute st:inset-0 st:py-0">
          <div className="relative h-[270px] w-[333px] max-[379px]:h-[244px] max-[379px]:w-[301px] st:h-[520px] st:w-[640px]">
            <div className="h-[520px] w-[640px] origin-top-left scale-[.52] max-[379px]:scale-[.47] st:scale-100">
              <div ref={zoomBox} className="relative h-full w-full"><Bowl enter={api.enter} leave={api.leave} open={api.open} /></div>
            </div>
            {/* phones: the card sits below the bowl, so the empty pitch carries the title, then the section's own as it opens */}
            <p data-in="fade" className="pointer-events-none absolute left-1/2 top-1/2 m-0 w-[150px] -translate-x-1/2 -translate-y-1/2 whitespace-pre-line text-center font-hanson text-[13px] leading-[1.1] max-[379px]:text-[12px] st:hidden">
              {hover >= 0 ? SECS[hover].big : "EVERY SECTION\nIS A PROJECT."}
            </p>
          </div>
          <Card ref={card} hover={hover} flipped={flipped} setFlipped={setFlipped} paused={!!shown} />
        </div>

        <div className="relative z-[4] flex flex-wrap items-end justify-between gap-5 px-5 pb-8 st:static">
          <div data-in="bottom" className="hidden max-w-[340px] text-[11px] leading-[1.7] tracking-[.06em] st:absolute st:bottom-7 st:left-8 st:block">
            <div className="font-bold">EVERY SECTION IS A PROJECT.</div>
            <div className="text-[#4A4A46]">Hover to preview on the pitch. Click to take your seat.</div>
          </div>
          <button data-in="bottom" onClick={() => api.open(N - 1)}
            className={`inline-flex min-h-[48px] w-full items-center justify-center gap-3 bg-st-ink px-5 font-hanson text-[15px] text-st-paper st:absolute st:bottom-[26px] st:right-8 st:w-auto ${ring}`}>
            SAY HELLO <Arrow size={18} />
          </button>
        </div>
      </div>

      {/* splash: an ink curtain, hidden unless _document set .st-splash. The mark wipes in and the seven dots fill
          (globals.css), then the curtain rises off the stadium. */}
      <div ref={splash} aria-hidden="true" onPointerDown={() => lift.current?.()}
        className="st-splash-el fixed inset-0 z-[7] hidden items-center justify-center bg-st-ink text-st-paper">
        <div className="sp-in flex flex-col items-center gap-7">
          {/* an ink cover shrinks off the mark: a clip-path wipe would count as a layout shift */}
          <div className="relative">
            <RpsMark className="block h-auto w-[min(280px,62vw)]" fill="#F3F1EC" />
            <span className="st-splash-cover absolute -inset-1 bg-st-ink" />
          </div>
          <div className="flex gap-2.5">
            {SECS.map((c, i) => <i key={c.id} className="st-splash-dot h-[7px] w-[7px] rounded-full bg-[#3A3A36]" style={{ "--i": i }} />)}
          </div>
          <p className="m-0 text-[11px] tracking-[.16em] text-st-seat">JOSH TETTEH · ACCRA, GH</p>
        </div>
      </div>

      <div ref={overlay} role="dialog" aria-modal="true" aria-label="Section details"
        className="invisible fixed inset-0 z-[6] overflow-auto overscroll-contain bg-st-paper opacity-0">
        <Detail shown={shown} go={go} posts={posts} />
      </div>
    </div>
  );
}
