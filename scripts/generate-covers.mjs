import fs from "fs";
import path from "path";

import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coversDir = path.join(__dirname, "..", "public", "covers");
fs.mkdirSync(coversDir, { recursive: true });

const COVERS = [
  {
    slug: "seven-moons",
    title: ["THE SEVEN", "MOONS OF", "MAALI ALMEIDA"],
    author: "SHEHAN KARUNATILAKA",
    tag: "BOOKER PRIZE WINNER",
    bg1: "#0F172A",
    bg2: "#3B0764",
    accent: "#F59E0B",
    ink: "#FEF3C7",
    motif: "moons",
  },
  {
    slug: "madol-doova",
    title: ["MADOL", "DOOVA"],
    author: "MARTIN WICKRAMASINGHE",
    tag: "SRI LANKAN CLASSIC",
    bg1: "#064E3B",
    bg2: "#047857",
    accent: "#FDE047",
    ink: "#ECFDF5",
    motif: "island",
  },
  {
    slug: "cinnamon-gardens",
    title: ["CINNAMON", "GARDENS"],
    author: "SHYAM SELVADURAI",
    tag: "COLOMBO EDITION",
    bg1: "#7C2D12",
    bg2: "#B45309",
    accent: "#FDE68A",
    ink: "#FFFBEB",
    motif: "cinnamon",
  },
  {
    slug: "running-in-the-family",
    title: ["RUNNING IN", "THE FAMILY"],
    author: "MICHAEL ONDAATJE",
    tag: "MEMOIR",
    bg1: "#1E3A8A",
    bg2: "#0EA5E9",
    accent: "#F43F5E",
    ink: "#F0F9FF",
    motif: "waves",
  },
  {
    slug: "atomic-habits",
    title: ["ATOMIC", "HABITS"],
    author: "JAMES CLEAR",
    tag: "NEW ARRIVAL",
    bg1: "#FEFCE8",
    bg2: "#FDE68A",
    accent: "#DC2626",
    ink: "#18181B",
    motif: "orb",
  },
  {
    slug: "design-of-everyday-things",
    title: ["THE DESIGN OF", "EVERYDAY", "THINGS"],
    author: "DON NORMAN",
    tag: "DESIGN CLASSIC",
    bg1: "#DC2626",
    bg2: "#991B1B",
    accent: "#FBBF24",
    ink: "#FFFFFF",
    motif: "arch",
  },
  {
    slug: "sapiens",
    title: ["SAPIENS", "A BRIEF HISTORY", "OF HUMANKIND"],
    author: "YUVAL NOAH HARARI",
    tag: "HISTORY",
    bg1: "#EA580C",
    bg2: "#C2410C",
    accent: "#FEF08A",
    ink: "#FFF7ED",
    motif: "sunburst",
  },
  {
    slug: "al-combined-maths",
    title: ["G.C.E. A/L", "COMBINED", "MATHEMATICS"],
    author: "PROF. K. PERERA",
    tag: "ACADEMIC EDITION",
    bg1: "#0F766E",
    bg2: "#115E59",
    accent: "#5EEAD4",
    ink: "#F0FDFA",
    motif: "grid",
  },
  {
    slug: "funny-boy",
    title: ["FUNNY", "BOY"],
    author: "SHYAM SELVADURAI",
    tag: "LITERARY FICTION",
    bg1: "#BE185D",
    bg2: "#831843",
    accent: "#FBCFE8",
    ink: "#FDF2F8",
    motif: "prism",
  },
  {
    slug: "gamperaliya",
    title: ["GAMPERALIYA", "THE CHANGING", "VILLAGE"],
    author: "MARTIN WICKRAMASINGHE",
    tag: "KOGGALA TRILOGY",
    bg1: "#3F6212",
    bg2: "#14532D",
    accent: "#FCA5A5",
    ink: "#F7FEE7",
    motif: "lotus",
  },
  {
    slug: "clean-architecture",
    title: ["CLEAN", "ARCHITECTURE"],
    author: "ROBERT C. MARTIN",
    tag: "ENGINEERING",
    bg1: "#1D4ED8",
    bg2: "#1E1B4B",
    accent: "#38BDF8",
    ink: "#EFF6FF",
    motif: "blueprint",
  },
  {
    slug: "psychology-of-money",
    title: ["THE", "PSYCHOLOGY", "OF MONEY"],
    author: "MORGAN HOUSEL",
    tag: "FINANCE",
    bg1: "#065F46",
    bg2: "#022C22",
    accent: "#34D399",
    ink: "#ECFDF5",
    motif: "stack",
  },
];

function motifSvg(spec) {
  switch (spec.motif) {
    case "moons":
      return `
        <circle cx="280" cy="390" r="88" fill="${spec.accent}" opacity="0.92"/>
        <circle cx="315" cy="370" r="78" fill="${spec.bg2}"/>
        <circle cx="120" cy="330" r="18" fill="${spec.accent}" opacity="0.7"/>
        <circle cx="170" cy="370" r="12" fill="#EC4899" opacity="0.8"/>
        <circle cx="145" cy="425" r="26" fill="#38BDF8" opacity="0.55"/>
        <circle cx="240" cy="490" r="10" fill="${spec.ink}" opacity="0.75"/>
      `;
    case "island":
      return `
        <circle cx="290" cy="350" r="56" fill="${spec.accent}" opacity="0.95"/>
        <path d="M40 465 Q150 385 260 445 T420 440 L420 560 L40 560 Z" fill="#022C22" opacity="0.85"/>
        <path d="M40 495 Q210 465 420 500 L420 560 L40 560 Z" fill="#10B981" opacity="0.5"/>
      `;
    case "cinnamon":
      return `
        <rect x="65" y="330" width="270" height="175" rx="87" fill="${spec.accent}" opacity="0.2"/>
        <circle cx="200" cy="415" r="76" fill="none" stroke="${spec.accent}" stroke-width="5"/>
        <circle cx="200" cy="415" r="48" fill="${spec.accent}" opacity="0.85"/>
        <circle cx="200" cy="415" r="20" fill="${spec.bg1}"/>
      `;
    case "waves":
      return `
        <path d="M40 370 Q130 320 220 370 T400 370" fill="none" stroke="${spec.accent}" stroke-width="14" stroke-linecap="round"/>
        <path d="M40 420 Q130 370 220 420 T400 420" fill="none" stroke="#FDE047" stroke-width="10" stroke-linecap="round" opacity="0.9"/>
        <path d="M40 470 Q130 420 220 470 T400 470" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      `;
    case "orb":
      return `
        <circle cx="205" cy="410" r="92" fill="none" stroke="${spec.ink}" stroke-width="2" stroke-dasharray="6 6" opacity="0.35"/>
        <circle cx="205" cy="410" r="58" fill="${spec.accent}"/>
        <circle cx="265" cy="350" r="14" fill="#2563EB"/>
        <circle cx="130" cy="450" r="10" fill="#16A34A"/>
      `;
    case "arch":
      return `
        <path d="M110 510 L110 385 A95 95 0 0 1 300 385 L300 510 Z" fill="${spec.accent}"/>
        <path d="M150 510 L150 405 A55 55 0 0 1 260 405 L260 510 Z" fill="${spec.bg1}"/>
        <circle cx="205" cy="410" r="22" fill="#FFFFFF"/>
      `;
    case "sunburst":
      return `
        <circle cx="205" cy="420" r="78" fill="${spec.accent}"/>
        <circle cx="205" cy="420" r="108" fill="none" stroke="${spec.accent}" stroke-width="3" opacity="0.5"/>
        <path d="M90 505 L205 350 L320 505 Z" fill="#7C2D12" opacity="0.72"/>
      `;
    case "grid":
      return `
        <rect x="85" y="330" width="235" height="170" fill="none" stroke="${spec.accent}" stroke-width="2.5" opacity="0.7"/>
        <line x1="85" y1="386" x2="320" y2="386" stroke="${spec.accent}" stroke-width="1.5" opacity="0.45"/>
        <line x1="85" y1="443" x2="320" y2="443" stroke="${spec.accent}" stroke-width="1.5" opacity="0.45"/>
        <line x1="163" y1="330" x2="163" y2="500" stroke="${spec.accent}" stroke-width="1.5" opacity="0.45"/>
        <line x1="241" y1="330" x2="241" y2="500" stroke="${spec.accent}" stroke-width="1.5" opacity="0.45"/>
        <path d="M90 485 Q180 335 315 350" fill="none" stroke="#FDE047" stroke-width="6" stroke-linecap="round"/>
      `;
    case "prism":
      return `
        <polygon points="205,315 320,495 90,495" fill="${spec.accent}" opacity="0.28"/>
        <polygon points="205,355 290,495 120,495" fill="#FB7185" opacity="0.85"/>
        <circle cx="205" cy="445" r="28" fill="#FDE047"/>
      `;
    case "lotus":
      return `
        <ellipse cx="205" cy="420" rx="34" ry="86" fill="${spec.accent}" opacity="0.9"/>
        <ellipse cx="205" cy="420" rx="34" ry="86" transform="rotate(-38 205 420)" fill="#FDE047" opacity="0.78"/>
        <ellipse cx="205" cy="420" rx="34" ry="86" transform="rotate(38 205 420)" fill="#38BDF8" opacity="0.7"/>
        <circle cx="205" cy="425" r="24" fill="${spec.bg1}"/>
      `;
    case "blueprint":
      return `
        <circle cx="205" cy="415" r="90" fill="none" stroke="${spec.accent}" stroke-width="3"/>
        <circle cx="205" cy="415" r="62" fill="none" stroke="#818CF8" stroke-width="3"/>
        <circle cx="205" cy="415" r="34" fill="${spec.accent}" opacity="0.9"/>
        <line x1="90" y1="415" x2="320" y2="415" stroke="#FFFFFF" stroke-width="1.2" opacity="0.45"/>
        <line x1="205" y1="305" x2="205" y2="525" stroke="#FFFFFF" stroke-width="1.2" opacity="0.45"/>
      `;
    case "stack":
      return `
        <rect x="95" y="455" width="220" height="32" rx="6" fill="${spec.accent}" opacity="0.95"/>
        <rect x="115" y="410" width="180" height="32" rx="6" fill="#FBBF24" opacity="0.92"/>
        <rect x="135" y="365" width="140" height="32" rx="6" fill="#F87171" opacity="0.9"/>
        <rect x="155" y="320" width="100" height="32" rx="6" fill="#A7F3D0" opacity="0.95"/>
      `;
  }
}

for (const spec of COVERS) {
  const titleLines = spec.title
    .map(
      (line, idx) =>
        `<text x="48" y="${122 + idx * 42}" font-family="Georgia, 'Times New Roman', serif" font-size="33" font-weight="700" letter-spacing="1.2" fill="${spec.ink}">${line}</text>`
    )
    .join("\n  ");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" width="400" height="560">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.bg1}"/>
      <stop offset="100%" stop-color="${spec.bg2}"/>
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.34"/>
      <stop offset="12%" stop-color="#FFFFFF" stop-opacity="0.16"/>
      <stop offset="22%" stop-color="#000000" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="560" fill="url(#bg)"/>
  <rect x="0" y="0" width="24" height="560" fill="url(#spine)"/>
  <line x1="24" y1="0" x2="24" y2="560" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1"/>
  <rect x="48" y="48" width="140" height="22" rx="11" fill="${spec.accent}" opacity="0.22"/>
  <text x="58" y="63" font-family="ui-monospace, Menlo, monospace" font-size="9.5" font-weight="700" letter-spacing="1.6" fill="${spec.accent}">${spec.tag}</text>
  ${titleLines}
  <line x1="48" y1="${116 + spec.title.length * 42}" x2="112" y2="${116 + spec.title.length * 42}" stroke="${spec.accent}" stroke-width="3"/>
  ${motifSvg(spec)}
  <text x="48" y="528" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" letter-spacing="2.2" fill="${spec.ink}" opacity="0.88">${spec.author}</text>
  <text x="358" y="528" text-anchor="end" font-family="ui-monospace, Menlo, monospace" font-size="10" fill="${spec.ink}" opacity="0.55">LK</text>
</svg>`;

  fs.writeFileSync(path.join(coversDir, `${spec.slug}.svg`), svg, "utf-8");
}

console.log(`Generated ${COVERS.length} vibrant full-color book covers in ${coversDir}`);
