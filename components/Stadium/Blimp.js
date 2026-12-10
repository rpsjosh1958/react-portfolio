import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { NPC_USER } from "../../data/stadium";
import { ring } from "./Detail";

const API = "https://npc-api.aikins.xyz";
const PROFILE = `https://npc.aikins.xyz/@${NPC_USER}`;

// Josh's now-playing from NPC: one /now read, then its live event stream. null = nothing playing.
// The stream closes while the tab is hidden, like NPC's own client.
function useNowPlaying() {
  const [track, setTrack] = useState(null);
  useEffect(() => {
    let es = null;
    const read = (d) => setTrack(d?.track?.title ? d.track : null);
    const open = () => {
      if (es || document.hidden) return;
      fetch(`${API}/v1/users/${NPC_USER}/now`).then((r) => (r.status === 200 ? r.json() : null)).then(read).catch(() => {});
      es = new EventSource(`${API}/v1/users/${NPC_USER}/events`);
      const on = (e) => { try { const d = JSON.parse(e.data); read(d?.data ?? d); } catch {} };
      es.addEventListener("update", on);
      es.addEventListener("message", on);
      es.addEventListener("clear", () => setTrack(null));
    };
    const close = () => { es?.close(); es = null; };
    const onVis = () => (document.hidden ? close() : open());
    open();
    document.addEventListener("visibilitychange", onVis);
    return () => { close(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return track;
}

// A blimp that drifts over the stadium towing a banner with what's playing. Lives in the bowl wrapper, above 01.
export default function Blimp() {
  const track = useNowPlaying();
  const craft = useRef();

  useGSAP(() => {
    const el = craft.current, left = () => el.parentElement.getBoundingClientRect().left;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void gsap.set(el, { x: () => (el.parentElement.offsetWidth - el.offsetWidth) / 2 });
    gsap.to(el, { y: -3, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
    // screen edge to screen edge, re-measured every lap so a resize sorts itself out
    // a third of the way in at load, so it's already on screen
    gsap.fromTo(el, { x: () => -left() - el.offsetWidth }, { x: () => innerWidth - left(), duration: (innerWidth + 300) / 40, ease: "none", repeat: -1, repeatRefresh: true }).progress(0.3);
  });

  const art = track?.artwork_url && new URL(track.artwork_url, API).href;
  const label = track ? `${track.title} — ${track.artist}` : `OFF AIR · @${NPC_USER.toUpperCase()} ON NPC`;
  return (
    <div ref={craft} className="pointer-events-none absolute -top-11 left-0 z-[4] flex items-center st:-top-[58px]">
      <a href={PROFILE} target="_blank" rel="noreferrer" title={label}
        className={`pointer-events-auto flex w-[204px] items-center gap-1.5 border-[1.5px] border-st-ink bg-st-paper px-1.5 py-1 text-[9px] font-bold tracking-[.08em] st:w-[240px] ${ring}`}>
        {track ? (art ? <img src={art} alt="" className="h-4 w-4 shrink-0 object-cover" /> : <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-st-blue" />)
          : <span className="h-2 w-2 shrink-0 rounded-full bg-st-seat" />}
        <span className={`truncate ${track ? "" : "text-[#4A4A46]"}`}>{track ? <><span className="text-st-blue">NOW PLAYING</span> · {label}</> : label}</span>
      </a>
      <span className="h-px w-3 bg-st-ink" />
      <svg width="44" height="18" viewBox="0 0 44 18" aria-hidden="true">
        <path d="M1 3l7 4v4l-7 4z" fill="#111" />
        <ellipse cx="25" cy="8" rx="18" ry="7" fill="#111" />
        <path d="M11 8h26" stroke="#3D4BFF" strokeWidth="2" />
        <rect x="21" y="14" width="8" height="4" rx="1" fill="#111" />
      </svg>
    </div>
  );
}
