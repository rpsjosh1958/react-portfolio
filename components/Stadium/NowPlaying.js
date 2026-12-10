import { useEffect, useState } from "react";
import { NPC_USER } from "../../data/stadium";
import { ring } from "./ui";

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

// Dotted grooves, like the bowl's seats, so the spin shows.
const groove = { fill: "none", strokeWidth: 0.9, strokeDasharray: "1 2" };

// The last icon in the header: a record. Off air it sits still and spins on hover; while Josh is playing
// something on NPC it spins with the cover as its label, and a tag under the icons says what it is.
// The tag hangs off the icon row (the nav), so on phones it starts at the gutter instead of running off-screen.
export default function NowPlaying() {
  const track = useNowPlaying();
  const art = track?.artwork_url && new URL(track.artwork_url, API).href;
  const label = track ? `${track.title} — ${track.artist}` : `@${NPC_USER.toUpperCase()} ON NPC`;
  return (
    <a href={PROFILE} target="_blank" rel="noreferrer" title={track ? label : undefined} className={`group block rounded-full ${ring}`}>
      <span className="relative block">
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"
          className={`block transition-transform duration-200 group-hover:-translate-y-0.5 ${track ? "animate-[spin_1.8s_linear_infinite]" : "group-hover:animate-[spin_1.8s_linear_infinite]"}`}>
          {track ? (
            <>
              <circle cx="21" cy="21" r="21" fill="#111" />
              <circle cx="21" cy="21" r="18" stroke="#C9C7C0" {...groove} />
              <circle cx="21" cy="21" r="15.5" stroke="#C9C7C0" {...groove} />
              <clipPath id="np-label"><circle cx="21" cy="21" r="12.5" /></clipPath>
              {art ? <image href={art} x="8.5" y="8.5" width="25" height="25" preserveAspectRatio="xMidYMid slice" clipPath="url(#np-label)" />
                : <circle cx="21" cy="21" r="12.5" fill="#3D4BFF" />}
              <circle cx="21" cy="21" r="1.4" fill="#F3F1EC" />
            </>
          ) : (
            <>
              <circle cx="21" cy="21" r="20.25" fill="none" stroke="#111" strokeWidth="1.5" />
              <circle cx="21" cy="21" r="12" fill="#111" />
              <circle cx="21" cy="21" r="9" stroke="#F3F1EC" strokeOpacity=".6" {...groove} />
              <circle cx="21" cy="21" r="3.5" fill="#FF6A1A" />
              <circle cx="21" cy="21" r="1" fill="#F3F1EC" />
            </>
          )}
        </svg>
        {track && <span className="absolute right-0 top-0 h-2.5 w-2.5 animate-pulse rounded-full bg-st-blue ring-2 ring-st-paper" />}
      </span>
      <span className={`pointer-events-none absolute left-0 top-full mt-2 flex max-w-[calc(100vw-40px)] gap-1.5 whitespace-nowrap bg-st-ink px-2 py-1 text-[10px] font-bold tracking-[.1em] text-st-paper transition-opacity duration-200 st:left-auto st:right-0 st:max-w-[280px] ${track ? "" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
        <span className={track ? "text-[#8E9BFF]" : "text-st-seat"}>{track ? "NOW PLAYING" : "OFF AIR"} ·</span>
        <span className="truncate">{label}</span>
      </span>
    </a>
  );
}
