import { useRef, useState } from "react";
import gsap from "gsap";
import { RPS_MEANING } from "../../data/stadium";
import { ring } from "./ui";

// Rock, paper and scissors as line icons in the stadium's style (24×24, currentColor).
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const ICONS = {
  rock: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M7.5 6.2 13.6 4.4 18.8 7.6 20.4 13.8 16.6 19.4 9.2 19.8 4.2 15.6 4.4 9.6Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  ),
  paper: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <path d="M6 3h8l5 5v13H6z" {...line} /><path d="M14 3v5h5M9 12.5h7M9 16h5" {...line} />
    </svg>
  ),
  scissors: (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
      <circle cx="6" cy="6.5" r="2.8" {...line} /><circle cx="6" cy="17.5" r="2.8" {...line} />
      <path d="M8.4 8.1 20 17M8.4 15.9 20 7" {...line} />
    </svg>
  ),
};
const BG = { rock: "#FF6A1A", paper: "#F3F1EC", scissors: "#E1FF4F" };
const { hands, origin, closer } = RPS_MEANING;
const hand = (id) => hands.find((h) => h.id === id);
const outcome = (you, me) => (you === me ? 0 : hand(you).beats === me ? 1 : -1);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const label = "text-[10px] font-bold tracking-[.14em]";

// The header's RPS? chip: its icon takes turns as rock, paper and scissors (and pumps on hover, like a hand
// before "shoot"). It opens a native <dialog> with what RPS stands for, dealt in as three cards, and a round to play.
export default function Rps() {
  const dlg = useRef(), timer = useRef();
  const [game, setGame] = useState({ you: null, me: null, call: "", score: [0, 0] });

  const open = () => {
    dlg.current.showModal();
    if (reduced()) return;
    const q = gsap.utils.selector(dlg.current);
    gsap.fromTo(q(".rp-in"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", overwrite: true });
    gsap.fromTo(q(".rp-hand"), { y: 48, rotation: (i) => [-9, 4, 11][i], autoAlpha: 0 },
      { y: 0, rotation: 0, autoAlpha: 1, duration: 0.75, stagger: 0.09, delay: 0.15, ease: "back.out(1.5)", overwrite: true });
  };

  // "Rock… paper… scissors…" then both hands show. My throw is random.
  const play = (you) => {
    clearTimeout(timer.current);
    const me = hands[Math.floor(Math.random() * 3)].id;
    const calls = reduced() ? [] : ["ROCK…", "PAPER…", "SCISSORS…"];
    const step = (i) => {
      if (i < calls.length) {
        setGame((g) => ({ ...g, you, me: null, call: calls[i] }));
        timer.current = setTimeout(() => step(i + 1), 260);
      } else {
        const r = outcome(you, me);
        setGame((g) => ({ you, me, call: "", score: [g.score[0] + (r > 0), g.score[1] + (r < 0)] }));
      }
    };
    step(0);
  };

  const r = game.me && outcome(game.you, game.me);
  const result = !game.you ? "Pick one."
    : !game.me ? game.call
    : r > 0 ? `You win. ${hand(game.you).season}` : r < 0 ? `I win. ${hand(game.me).season}` : "Draw. Go again.";
  const Thrown = ({ id }) => { const I = ICONS[id]; return <I className="h-5 w-5" />; };

  return (
    <>
      <button type="button" data-in="top" onClick={open} aria-haspopup="dialog" aria-label="RPS? What it stands for"
        className={`group inline-flex h-[26px] items-center gap-1.5 rounded-full px-2.5 ${label} shadow-[inset_0_0_0_1.5px_#111] transition-colors duration-200 hover:bg-st-ink hover:text-st-paper ${ring}`}>
        <span className="relative h-3.5 w-3.5 group-hover:animate-[rps-pump_.45s_ease-in-out_infinite]">
          {hands.map(({ id }) => { const I = ICONS[id]; return <I key={id} className="rps-g absolute inset-0 h-full w-full" />; })}
        </span>
        RPS?
      </button>

      {/* a click on the backdrop lands on the <dialog> itself */}
      <dialog ref={dlg} aria-labelledby="rps-title" onClick={(e) => e.target === dlg.current && dlg.current.close()}
        className="m-auto max-h-[calc(100svh-24px)] w-[min(780px,calc(100vw-24px))] overflow-auto overscroll-contain rounded-xl border-0 bg-st-ink p-0 text-st-paper backdrop:bg-[rgba(17,17,17,.55)]">
        <div className="flex flex-col gap-6 p-5 st:p-9">
          <div className="rp-in flex items-center justify-between gap-4">
            <span className={`${label} text-st-orange`}>RPS · WHAT IT STANDS FOR</span>
            <button type="button" onClick={() => dlg.current.close()} aria-label="Close"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C1F] transition-colors hover:bg-st-paper hover:text-st-ink ${ring}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" /></svg>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <h2 id="rps-title" className="rp-in m-0 font-hanson text-[clamp(30px,6.4vw,54px)] leading-[.9] tracking-[-.02em]">ROCK, PAPER,<br />SCISSORS.</h2>
            <p className="rp-in m-0 max-w-[600px] font-archivo text-[15px] leading-relaxed text-[#B8B5AD]">{origin}</p>
          </div>

          <ul className="m-0 grid list-none gap-2.5 p-0 st:grid-cols-3">
            {hands.map((h) => {
              const I = ICONS[h.id];
              return (
                <li key={h.id} className={`rp-hand flex flex-col gap-3 rounded-lg p-4 st:gap-4 text-st-ink transition-shadow duration-300 ${game.you === h.id ? "shadow-[0_0_0_3px_#111,0_0_0_5px_#F3F1EC]" : ""}`} style={{ background: BG[h.id] }}>
                  <div className="flex items-start justify-between gap-2">
                    <I className="h-9 w-9 st:h-11 st:w-11" />
                    <span className={label}>BEATS {h.beats.toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="font-hanson text-[22px] leading-none">{h.name}</div>
                    <div className={`${label} mt-1.5`}>{h.role}</div>
                  </div>
                  <p className="m-0 font-archivo text-[14px] leading-snug">{h.line}</p>
                </li>
              );
            })}
          </ul>

          <p className="rp-in m-0 max-w-[600px] font-hanson text-[16px] leading-snug st:text-[18px]">{closer}</p>

          <div className="rp-in flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[#2A2A2E] pt-5">
            <span className={label}>PLAY A ROUND</span>
            <div className="flex gap-2">
              {hands.map((h) => {
                const I = ICONS[h.id];
                return (
                  <button key={h.id} type="button" onClick={() => play(h.id)} aria-label={`Throw ${h.id}`} aria-pressed={game.you === h.id}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-st-paper hover:text-st-ink ${game.you === h.id ? "bg-st-paper text-st-ink" : "bg-[#1C1C1F]"} ${ring}`}>
                    <I className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className="m-0 flex min-h-[20px] flex-1 basis-[220px] items-center gap-2 text-[11px] tracking-[.08em]">
              {game.me && <span className="inline-flex items-center gap-1.5 font-bold" aria-label={`You threw ${game.you}, I threw ${game.me}.`}><Thrown id={game.you} /><span aria-hidden="true">vs</span><Thrown id={game.me} /></span>}
              <span>{result}</span>
            </p>
            <span className={`${label} text-[#8E8C86]`}>YOU {game.score[0]} · {game.score[1]} ME</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
