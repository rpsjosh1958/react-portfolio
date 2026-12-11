// Homepage ("The Stadium") content. Projects and socials come from the existing JSON; this file only adds
// what the stadium needs on top: the seven sections, their card designs and the experience timeline.
import projects from "./projects-data.json";
import portfolio from "./portfolio.json";

const social = (title) => portfolio.socials.find((s) => s.title === title).link;
export const LINKS = {
  github: social("Github"),
  linkedin: social("LinkedIn"),
  x: social("Twitter"),
  email: social("Email"),
  cv: "/cv.pdf", // JOSH TETTEH CV 2026
};
const EMAIL = LINKS.email.replace("mailto:", "");
const biz360 = projects.find((p) => p.id === "biz360"); // section 05: its link and stack come from the JSON
export const NPC_USER = "ysljosh"; // npc.aikins.xyz: live now-playing, the record in the header

export { projects };

// `media` fills the LIVE BUILD panel and loads only when the section opens: { video: "/x.mp4" }, { embed: "https://…" }
// or { image, alt } (`long: true` scrolls a full-page screenshot inside the panel; `phone: true` puts it in a phone, plus `bar: true` if the shot keeps its status bar). `spots` turns phrases of the body
// into buttons that swap the panel to their own media; pressing one again goes back to `media`.
// What RPS stands for: the RPS? chip beside the name opens it (Stadium/Rps). Each hand beats the one in `beats`.
export const RPS_MEANING = {
  origin: "Honest answer: I stole it. At Accra Academy my guy Arnold went by RPS, it sounded too cool, so I took it and put my name on the end. People kept asking what it stood for, so now it’s Rock, Paper, Scissors, and that turns out to be exactly how life works.",
  closer: "Life cycles you through all three, and none of them wins every round. Know what season you’re in.",
  hands: [
    { id: "rock", name: "ROCK", role: "THE FOUNDATION", beats: "scissors", season: "Rock season: stay solid.",
      line: "Resilience. Stay solid and take the hits. Stay a rock too long, though, and you go rigid." },
    { id: "paper", name: "PAPER", role: "THE ADAPTATION", beats: "rock", season: "Paper season: adapt.",
      line: "Flexibility. You can’t brute-force everything: pivot, learn the new framework, change the room." },
    { id: "scissors", name: "SCISSORS", role: "THE SHARP DECISION", beats: "paper", season: "Scissors season: cut something loose.",
      line: "Cut the dead weight: the bad habits, and whatever’s draining your peace." },
  ],
};

export const SECS = [
  { id: "bhim", num: "01", short: "BHIM FEST 2026", kicker: "NEXT.JS / THREE.JS", big: "BHIM FEST\n2026", demo: true, url: "https://bhimfestival.com",
    media: { image: "/stadium/bhim-home.webp", alt: "The BHIM Festival 2026 homepage, top to bottom", long: true },
    spots: {
      "3D festival map": { image: "/stadium/bhim-map.webp", alt: "The 3D festival map of UG Sports Stadium, with tappable zones" },
      "3D ticket animation": { video: "/stadium/bhim-ticket.mp4" }, // [ADD: the ticket video at public/stadium/bhim-ticket.mp4]
    },
    body: "The official site for BHIM Festival 2026, Stonebwoy’s artist-led music festival at UG Sports Stadium on 24 December.\n\nI developed the whole site in Next.js: line-up, tickets and FAQs, the decade documentary, news, the countdown, past editions, vendors and the newsletter. On top of that I built the interactive 3D festival map in Three.js, with tappable zones, routes and Find my seat, and the 3D ticket animation.\n\nDevelopment, 3D map + ticket animation: me. Creative direction: Kuuku.",
    tags: ["NEXT.JS", "THREE.JS", "WEBGL", "MOTION"] },
  // The live map is password-protected, so no public link.
  { id: "newmont", num: "02", short: "NEWMONT", kicker: "THREE.JS · EVENT PLANNING", big: "NEWMONT\nAT 20", demo: true,
    media: { image: "/stadium/newmont-map.webp", alt: "The Newmont at 20 site map: stadium, truss pavilion, gallery and catering in 3D" },
    spots: {
      "view from the seat": { image: "/stadium/newmont-seat.webp", alt: "View from a front-row seat: the stage, its 52 executive chairs and the LED screens" },
      "exhibition gallery": { image: "/stadium/newmont-gallery.webp", alt: "Gallery walkthrough, Section 1: The Foundation, 2006–2010" },
    },
    body: "A to-scale 3D site map for Newmont Ahafo South’s 20th anniversary at Ahafo Kenyasi Sports Stadium on 20 November, built so Lionheart Productions’ planners could walk the event before the day.\n\nThe stadium and every build sit at real production dimensions: the 38 × 37 m truss pavilion, stage and screens, the VIP Blue Lounge, catering, media and emergency services. Planners can find any of the 602 seats and check the view from the seat, follow each guest portal from gate to seat, and walk the exhibition gallery era by era.\n\n3D map: me. Event design and production: Lionheart Productions.",
    tags: ["THREE.JS", "WEBGL", "3D SITE MAP", "EVENT PLANNING"] },
  { id: "literally", num: "03", short: "LITERALLY", kicker: "FLUTTER · WORD GAME", big: "LITERALLY", demo: true,
    url: "https://literally.rpsjosh.dev", urlLabel: "PLAY LITERALLY",
    media: { image: "/stadium/literally-home.webp", alt: "Literally’s home screen: Take it literally., the next board, streak, hints and reveals", phone: true },
    spots: {
      "Say what you see": { image: "/stadium/literally-intro.webp", alt: "Onboarding: CUT above REST = a cut above the rest", phone: true },
      "boards that move": { image: "/stadium/literally-board.webp", alt: "A puzzle board: HE😎AD over 🏠 = $0", phone: true },
      "leaderboard": { image: "/stadium/literally-ranks.webp", alt: "The leaderboard, with other players’ names hidden", phone: true },
    },
    body: "A picture-rebus game where every board literally shows a phrase. CUT sitting above REST? That’s a cut above the rest. Say what you see.\n\nI designed and built it in Flutter: 159 boards that move, so the motion is the first clue, plus hints and reveals, clean-solve streaks and a live leaderboard. One account works across Literally, Actually and Sorta, and progress follows you between devices.",
    tags: ["FLUTTER", "DART", "RIVERPOD", "FIREBASE"] },
  { id: "affinity", num: "04", short: "AFFINITY", kicker: "DAY JOB · FLUTTER", big: "AFFINITY FOR\nBUSINESS", demo: true,
    // real TestFlight screens, with the email, business name, balances, account and phone numbers painted out
    media: { image: "/stadium/affinity-home.webp", alt: "Affinity for Business home: the total balance, hidden, and quick actions for payment links, POS requests and sending money", phone: true, bar: true },
    spots: {
      "sign in": { image: "/stadium/affinity-login.webp", alt: "Sign-in screen: Welcome back, enter your email address or number", phone: true, bar: true },
      "accounts at a glance": { image: "/stadium/affinity-accounts.webp", alt: "Accounts: Business Daily, Growth, Future and Boost (coming soon), balances hidden", phone: true, bar: true },
      "request payments": { image: "/stadium/affinity-pay.webp", alt: "Waiting for payment: a mobile-wallet request sent to a customer, account and phone numbers hidden", phone: true, bar: true },
    },
    body: "The mobile app for Affinity’s business platform, built in Flutter to sit alongside the existing web app. Businesses sign in, see their accounts at a glance and request payments straight to a customer’s mobile wallet.\n\nI’m taking it from design through to testing, and it’s on TestFlight now.",
    tags: ["FLUTTER", "DART", "IOS", "ANDROID"] },
  { id: "biz360", num: "05", short: "BIZ360", kicker: "PANDORA · REACT NATIVE", big: "BIZ360\nERP", demo: true,
    url: biz360.url, urlLabel: "VISIT BIZ360",
    media: { image: "/stadium/biz360-store.webp", alt: "Biz360 ERP on the App Store, by Pandora Software: its sign-in screen and a dashboard of orders, invoices and top vendors", phone: true, bar: true },
    body: "Pandora Software’s ERP. The web app runs the business, and the Biz360 app takes it to iOS and Android: employee self-service, plus dashboards for orders, invoices and top vendors.\n\nI led the mobile build in React Native and Expo as a frontend engineer at Pandora, from 2024 to 2026.",
    tags: biz360.stack.map((t) => t.toUpperCase()) },
  { id: "journey", num: "06", short: "EXPERIENCE", kicker: "THE JOURNEY", big: "A LITTLE\nCONTEXT", demo: false, body: "", tags: [] },
  { id: "contact", num: "07", short: "ME", kicker: "EXIT GATE", big: "SAY\nHELLO", demo: false,
    body: `Got a project?\n\nEmail: ${EMAIL}`,
    url: LINKS.email, urlLabel: "EMAIL ME",
    tags: ["OPEN TO WORK", ["GITHUB", LINKS.github], ["LINKEDIN", LINKS.linkedin], ["X", LINKS.x]] },
];

// Idle business-card colourways, cycled every 4.5–8s.
export const THEMES = [
  { bg: "#111111", ink: "#F3F1EC", accent: "#FF6A1A" },
  { bg: "#3D4BFF", ink: "#F3F1EC", accent: "#E1FF4F" },
  { bg: "#FF6A1A", ink: "#111111", accent: "#111111" },
  { bg: "#E8E5DD", ink: "#111111", accent: "#3D4BFF" },
];

// The card each section turns into on hover. `logos`: [src, height px] pairs from public/stadium/logos, in place of a motif.
export const CARDS = {
  bhim: { bg: "#0E0E10", ink: "#F3F1EC", accent: "#E8C547", logos: [["/stadium/logos/bhim.png", 44]], label: "DEV PASS · ALL ACCESS", title: "BHIM FEST\n2026", sub: "NEXT.JS · THREE.JS · 3D MAP · TICKET ANIMATION", fL: "24.12.26", fR: "UG STADIUM" },
  newmont: { bg: "#14233F", ink: "#F3F1EC", accent: "#D4AF5A", logos: [["/stadium/logos/newmont.png", 12], ["/stadium/logos/newmont-20.png", 26]], tile: true, label: "PAVILION · 02", title: "NEWMONT\nAT 20", sub: "THREE.JS · TO-SCALE PLANNING MAP", fL: "20.11.26", fR: "AHAFO, GH" },
  literally: { bg: "#F15822", ink: "#F3F1EC", accent: "#111111", motif: "lit", label: "PUZZLE PASS · 03", title: "LITERALLY", sub: "SAY WHAT YOU SEE. · PICTURE REBUS GAME", fL: "159 BOARDS", fR: "FLUTTER" },
  affinity: { bg: "#3D4BFF", ink: "#F3F1EC", accent: "#E1FF4F", logos: [["/stadium/logos/affinity.png", 34]], label: "BUSINESS · 04", title: "AFFINITY FOR\nBUSINESS", sub: "FLUTTER · ON TESTFLIGHT", fL: "•••• 2026", fR: "MOBILE DEV" },
  biz360: { bg: "#235E8C", ink: "#F3F1EC", accent: "#BFE0F5", logos: [["/stadium/logos/biz360.png", 34]], tile: true, label: "ENTERPRISE · 05", title: "BIZ360\nERP", sub: "REACT NATIVE · EXPO · IOS + ANDROID", fL: "2024 – 26", fR: "PANDORA" },
  journey: { bg: "#E8E5DD", ink: "#111111", accent: "#FF6A1A", motif: "bars", label: "EXPERIENCE · 06", title: "A LITTLE\nCONTEXT", sub: "KNUST → NCA → PANDORA → AFFINITY", fL: "2023", fR: "NOW" },
  contact: { bg: "#FF6A1A", ink: "#111111", accent: "#111111", motif: "rps", label: "EXIT GATE · 07", title: "SAY\nHELLO", sub: EMAIL, fL: "ACCRA, GH", fR: "OPEN TO WORK" },
};

// Back of the card: Selected Works, straight from projects-data.json.
export const WORKS = ["maleewa", "actually", "copdrop", "sorta", "chaos", "kamen"].map((id) => {
  const p = projects.find((x) => x.id === id);
  return { id, name: p.title, type: `${p.category} · ${p.stack[0]}`.toUpperCase(), body: p.description,
    tags: p.stack.map((t) => t.toUpperCase()), url: p.url, image: p.image };
});

// 07 Contact doubles as the About page. Bio: portfolio.json `aboutpara` (editable in /edit).
export const ABOUT = {
  bio: portfolio.aboutpara,
  services: [
    ["Web apps", "React · Next.js · TypeScript · Flutter + Jaspr"],
    ["Mobile apps", "Flutter · React Native · Expo"],
    ["Websites", "WordPress · HTML/CSS · Tailwind"],
    ["UI/UX", "Figma, wireframes to hi-fi"],
    ["Graphic design", "Photoshop · Illustrator · brand kits"],
    ["Motion + video", "After Effects · CapCut · live streams"],
  ],
  elsewhere: [
    ["RPS RECAP · SPOTIFY", "https://open.spotify.com/show/2CC9k3Wkb36ttOmmFup38u"],
    ["RPS RECAP · APPLE", "https://podcasts.apple.com/gh/podcast/rps-recap/id1657300696"],
    ["NPC · NOW PLAYING", `https://npc.aikins.xyz/@${NPC_USER}`],
    ["PINTEREST", social("Pinterest")],
  ],
};

// 06 Experience. l/t place each stop on the desktop path; `logo` is an image path for the round slot,
// `url` an optional link under the stop.
export const TIMELINE = [
  { name: "KNUST", role: "BSc Telecom Engineering", dates: "2019 – 2023", logo: "/stadium/logos/knust.png", l: "6%", t: 262, first: true },
  { name: "National Communications Authority", role: "National Service", dates: "2023 – 2024", logo: "/stadium/logos/nca.png", l: "25%", t: 232 },
  { name: "Pandora Software", role: "Frontend Engineer · React Native ERP", dates: "2024 – 2026", logo: "/stadium/logos/pandora.png", l: "44%", t: 190 },
  { name: "Affinity Africa", role: "Mobile App Developer · Flutter", dates: "2026 – Now", logo: "/stadium/logos/affinity-mark.png", l: "63%", t: 130 },
  { name: "Freelance", role: "Mostly flyers, also websites. Lately 3D: BHIM Fest, Newmont at 20", dates: "2023 – Now", l: "82%", t: 50, live: true,
    url: "https://www.pinterest.com/rpsjosh/my-art-works-as-a-graphic-designer/", urlLabel: "SEE THE FLYERS" },
];
