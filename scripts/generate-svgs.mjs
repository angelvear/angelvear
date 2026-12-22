import fs from "node:fs";
import path from "node:path";

const USERNAME = "angelvear";
const OUT_DIR = path.resolve(process.cwd(), "assets");
fs.mkdirSync(OUT_DIR, { recursive: true });

const PROJECTS = [
  {
    slug: "nothingNotch",
    name: "DotNotch",
    badge: "DYNAMIC NOTCH",
    accent: "#18A96B",
    line1: "Dynamic Notch for Windows with Dot-Matrix clock,",
    line2: "live telemetry, Newsroom & 5 adaptive wallpapers.",
    tags: ["Tauri v2", "Rust", "Vanilla JS"],
    dots: 8,
  },
  {
    slug: "dotExplorer",
    name: "DotExplorer",
    badge: "WINDOWS APP",
    accent: "#D71921",
    line1: "Fast, minimalist Windows file explorer built with",
    line2: "Dot-Matrix visual language and native Rust I/O.",
    tags: ["Tauri v2", "Rust", "Win32"],
    dots: 7,
  },
  {
    slug: "Widwatch",
    name: "WidWatch",
    badge: "6 THEMES · v0.5",
    accent: "#D71921",
    line1: "Modular Dot-Matrix desktop widget with Pomodoro,",
    line2: "Open-Meteo weather, EN/ES UI & .exe/.msi releases.",
    tags: ["Tauri v2", "Rust", "Canvas"],
    dots: 8,
  },
  {
    slug: "Nothing-newsroom",
    name: "Nothing Newsroom",
    badge: "COMMUNITY",
    accent: "#3B82F6",
    line1: "Native desktop client for nothing.community using",
    line2: "Rust reqwest proxy with zero CORS overhead.",
    tags: ["Tauri v2", "Rust", "reqwest"],
    dots: 6,
  },
  {
    slug: "gestorArchivos",
    name: "gestorArchivos",
    badge: ".NET 9 · WPF",
    accent: "#D97706",
    line1: "Windows file & storage manager styled in Dot-Matrix",
    line2: "aesthetic with async scanning & safe Recycle Bin.",
    tags: ["C#", "WPF", ".NET 9"],
    dots: 7,
  },
  {
    slug: "Guia-TV",
    name: "Guía TV",
    badge: "ZERO BACKEND",
    accent: "#18A96B",
    line1: "100% client-side XMLTV guide with streaming",
    line2: "DecompressionStream('.xml.gz') in pure JS.",
    tags: ["Vanilla JS", "XMLTV", "Gzip"],
    dots: 7,
  },
];

const THEMES = {
  dark: {
    bg: "#0D0E12",
    bgGradA: "#161820",
    bgGradB: "#0B0C10",
    surface: "#15171F",
    surfaceInner: "#1C1F2A",
    notchBg: "#11131A",
    border: "rgba(255,255,255,0.12)",
    borderSoft: "rgba(255,255,255,0.08)",
    fg: "#F4F5F7",
    muted: "#9599A6",
    dotGrid: "rgba(255,255,255,0.06)",
    dotOff: "rgba(255,255,255,0.12)",
    pillBg: "rgba(255,255,255,0.07)",
    accent: "#D71921",
    accentSecondary: "#18A96B",
    glowOpacity: "0.22",
  },
  light: {
    bg: "#EEF0ED",
    bgGradA: "#F7F8F6",
    bgGradB: "#E8EBE6",
    surface: "#F9FAF8",
    surfaceInner: "#FFFFFF",
    notchBg: "#FFFFFF",
    border: "rgba(18,19,21,0.12)",
    borderSoft: "rgba(18,19,21,0.08)",
    fg: "#121315",
    muted: "#585C65",
    dotGrid: "rgba(18,19,21,0.065)",
    dotOff: "rgba(18,19,21,0.12)",
    pillBg: "rgba(18,19,21,0.055)",
    accent: "#D71921",
    accentSecondary: "#18A96B",
    glowOpacity: "0.14",
  },
};

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function fetchGitHubStats() {
  const headers = {
    "User-Agent": "angelvear-profile-generator",
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const fallback = {
    publicRepos: 21,
    totalStars: 0,
    followers: 0,
    repoStars: {},
    updatedDate: new Date().toISOString().slice(0, 10),
  };

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, { headers }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`, { headers }),
    ]);

    if (!userRes.ok || !reposRes.ok) return fallback;

    const user = await userRes.json();
    const repos = await reposRes.json();

    const repoStars = {};
    let totalStars = 0;
    for (const r of Array.isArray(repos) ? repos : []) {
      const stars = Number(r.stargazers_count) || 0;
      totalStars += stars;
      repoStars[r.name] = stars;
    }

    return {
      publicRepos: Number(user.public_repos) || fallback.publicRepos,
      totalStars,
      followers: Number(user.followers) || 0,
      repoStars,
      updatedDate: new Date().toISOString().slice(0, 10),
    };
  } catch {
    return fallback;
  }
}

function renderDots(x, y, lit, total, color, offColor, radius = 3.2, gap = 10.5) {
  let out = "";
  for (let i = 0; i < total; i++) {
    const cx = x + i * gap;
    const fill = i < lit ? color : offColor;
    out += `<circle cx="${cx}" cy="${y}" r="${radius}" fill="${fill}" />`;
  }
  return out;
}

function buildHeroSvg(mode, stats) {
  const t = THEMES[mode];
  const primaryGlow = mode === "dark" ? "#D71921" : "#18A96B";
  const secondaryGlow = mode === "dark" ? "#18A96B" : "#D71921";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="252" viewBox="0 0 900 252" fill="none" role="img" aria-label="Ángel Velasco — Dot Matrix Developer Profile">
  <defs>
    <linearGradient id="bg-${mode}" x1="0" y1="0" x2="900" y2="252" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bgGradA}" />
      <stop offset="100%" stop-color="${t.bgGradB}" />
    </linearGradient>
    <radialGradient id="glowA-${mode}" cx="0.86" cy="0.18" r="0.48">
      <stop offset="0%" stop-color="${primaryGlow}" stop-opacity="${t.glowOpacity}" />
      <stop offset="100%" stop-color="${primaryGlow}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="glowB-${mode}" cx="0.14" cy="0.88" r="0.44">
      <stop offset="0%" stop-color="${secondaryGlow}" stop-opacity="${t.glowOpacity}" />
      <stop offset="100%" stop-color="${secondaryGlow}" stop-opacity="0" />
    </radialGradient>
    <pattern id="dots-${mode}" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="${t.dotGrid}" />
    </pattern>
    <clipPath id="clip-${mode}">
      <rect x="2" y="2" width="896" height="248" rx="28" />
    </clipPath>
  </defs>

  <style>
    .sans { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .mono { font-family: ui-monospace, 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .live-dot { animation: pulseDot 2.2s ease-in-out infinite; }
  </style>

  <g clip-path="url(#clip-${mode})">
    <rect x="2" y="2" width="896" height="248" rx="28" fill="url(#bg-${mode})" />
    <rect x="2" y="2" width="896" height="248" fill="url(#dots-${mode})" />
    <rect x="2" y="2" width="896" height="248" fill="url(#glowA-${mode})" />
    <rect x="2" y="2" width="896" height="248" fill="url(#glowB-${mode})" />

    <!-- Top Dynamic Notch Pill -->
    <rect x="260" y="18" width="380" height="32" rx="16" fill="${t.notchBg}" stroke="${t.border}" stroke-width="1" />
    <circle cx="280" cy="34" r="4" fill="${t.accent}" class="live-dot" />
    <text x="294" y="38" class="mono" font-size="11" font-weight="600" letter-spacing="1.4" fill="${t.fg}">DOT MATRIX UI</text>
    <text x="424" y="38" class="mono" font-size="11" fill="${t.muted}">·</text>
    <text x="438" y="38" class="mono" font-size="11" letter-spacing="0.8" fill="${t.muted}">@ANGELVEAR · ESP</text>
    <circle cx="622" cy="34" r="3.5" fill="${t.accentSecondary}" />

    <!-- Main Identity -->
    <text x="40" y="102" class="sans" font-size="38" font-weight="700" letter-spacing="-0.8" fill="${t.fg}">Ángel Velasco</text>
    <text x="40" y="130" class="sans" font-size="15.5" font-weight="400" fill="${t.muted}">Desktop &amp; UI-Craft Developer — Windows · Tauri v2 · Rust · C# / WPF · Vanilla JS</text>
    <text x="40" y="152" class="mono" font-size="11.5" fill="${t.muted}">Building lightweight desktop utilities &amp; hardware-inspired Dot Matrix interfaces.</text>

    <!-- Bento Stat Tiles (Right / Bottom Row) -->
    <!-- Tile 1 -->
    <rect x="40" y="174" width="256" height="58" rx="16" fill="${t.surfaceInner}" stroke="${t.borderSoft}" stroke-width="1" />
    <text x="56" y="195" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.muted}">PUBLIC REPOS</text>
    <text x="56" y="220" class="mono" font-size="22" font-weight="700" fill="${t.fg}">${esc(stats.publicRepos)}</text>
    ${renderDots(164, 213, 7, 8, t.fg, t.dotOff, 3, 10)}

    <!-- Tile 2 -->
    <rect x="312" y="174" width="276" height="58" rx="16" fill="${t.surfaceInner}" stroke="${t.borderSoft}" stroke-width="1" />
    <text x="328" y="195" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.muted}">SHIPPED WINDOWS APPS</text>
    <text x="328" y="220" class="mono" font-size="22" font-weight="700" fill="${t.accentSecondary}">4</text>
    <text x="352" y="218" class="mono" font-size="11" fill="${t.muted}">.exe / .msi</text>
    ${renderDots(488, 213, 8, 8, t.accentSecondary, t.dotOff, 3, 10)}

    <!-- Tile 3 -->
    <rect x="604" y="174" width="256" height="58" rx="16" fill="${t.surfaceInner}" stroke="${t.borderSoft}" stroke-width="1" />
    <text x="620" y="195" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${t.muted}">GITHUB STARS · SYNC</text>
    <text x="620" y="220" class="mono" font-size="22" font-weight="700" fill="${t.accent}">${esc(stats.totalStars)}</text>
    <text x="748" y="218" class="mono" font-size="10.5" fill="${t.muted}">${esc(stats.updatedDate)}</text>
  </g>

  <rect x="2" y="2" width="896" height="248" rx="28" stroke="${t.border}" stroke-width="1.2" />
</svg>`;
}

function buildCardSvg(mode, project, stars) {
  const t = THEMES[mode];
  const tagChips = project.tags
    .map((tag, i) => {
      const w = Math.max(54, tag.length * 7.6 + 18);
      return { tag, w };
    });

  let chipX = 24;
  const chipsSvg = tagChips
    .map(({ tag, w }) => {
      const svg = `<rect x="${chipX}" y="122" width="${w.toFixed(0)}" height="22" rx="11" fill="${t.pillBg}" stroke="${t.borderSoft}" stroke-width="1" />` +
        `<text x="${(chipX + w / 2).toFixed(1)}" y="136.5" text-anchor="middle" class="mono" font-size="10" font-weight="500" fill="${t.fg}">${esc(tag)}</text>`;
      chipX += w + 7;
      return svg;
    })
    .join("\n    ");

  const starLabel = stars > 0 ? `★ ${stars}` : "REPO";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="436" height="164" viewBox="0 0 436 164" fill="none" role="img" aria-label="${esc(project.name)}">
  <defs>
    <radialGradient id="cglow-${mode}-${project.slug}" cx="0.92" cy="0.12" r="0.55">
      <stop offset="0%" stop-color="${project.accent}" stop-opacity="${mode === "dark" ? "0.20" : "0.14"}" />
      <stop offset="100%" stop-color="${project.accent}" stop-opacity="0" />
    </radialGradient>
    <clipPath id="cclip-${mode}-${project.slug}">
      <rect x="1.5" y="1.5" width="433" height="161" rx="22" />
    </clipPath>
  </defs>

  <style>
    .sans { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    .mono { font-family: ui-monospace, 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
  </style>

  <g clip-path="url(#cclip-${mode}-${project.slug})">
    <rect x="1.5" y="1.5" width="433" height="161" rx="22" fill="${t.surface}" />
    <rect x="1.5" y="1.5" width="433" height="161" fill="url(#cglow-${mode}-${project.slug})" />

    <!-- Top row: badge + star + arrow -->
    <circle cx="30" cy="28" r="4" fill="${project.accent}" />
    <text x="41" y="32" class="mono" font-size="10" font-weight="600" letter-spacing="1.1" fill="${t.muted}">${esc(project.badge)}</text>
    <text x="386" y="32" text-anchor="end" class="mono" font-size="10.5" font-weight="600" fill="${t.muted}">${esc(starLabel)}</text>
    <text x="412" y="32" text-anchor="end" class="mono" font-size="13" font-weight="600" fill="${project.accent}">↗</text>

    <!-- Title & description -->
    <text x="24" y="64" class="sans" font-size="20" font-weight="700" letter-spacing="-0.3" fill="${t.fg}">${esc(project.name)}</text>
    <text x="24" y="87" class="sans" font-size="12.5" fill="${t.muted}">${esc(project.line1)}</text>
    <text x="24" y="105" class="sans" font-size="12.5" fill="${t.muted}">${esc(project.line2)}</text>

    <!-- Bottom tags & dot meter -->
    ${chipsSvg}
    ${renderDots(334, 133, project.dots, 8, project.accent, t.dotOff, 2.7, 9.5)}
  </g>

  <rect x="1.5" y="1.5" width="433" height="161" rx="22" stroke="${t.border}" stroke-width="1.2" />
</svg>`;
}

function buildStackSvg(mode) {
  const t = THEMES[mode];
  const cols = [
    {
      title: "BACKEND",
      accent: "#D97706",
      items: [
        { label: "Java / Spring Boot", dots: 7 },
        { label: "C# / .NET", dots: 7 },
        { label: "Bootstrap", dots: 7 },
      ],
    },
    {
      title: "DESKTOP & SYSTEMS",
      accent: t.accent,
      items: [
        { label: "Rust / Tauri v2", dots: 8 },
        { label: "C# / WPF (.NET 9)", dots: 7 },
        { label: "Win32 / WebView2", dots: 7 },
      ],
    },
    {
      title: "FRONTEND & UI CRAFT",
      accent: t.accentSecondary,
      items: [
        { label: "HTML5 / CSS3 / Glass", dots: 8 },
        { label: "Vanilla JS / Canvas", dots: 8 },
        { label: "Tailwind / Design Sys", dots: 7 },
      ],
    },
    {
      title: "DELIVERY & TOOLING",
      accent: "#3B82F6",
      items: [
        { label: "GitHub Actions CI", dots: 8 },
        { label: "NSIS .exe / .msi", dots: 8 },
        { label: "Git / Pages / Vercel", dots: 7 },
      ],
    },
  ];

  const colSvgs = cols
    .map((col, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const x = 20 + colIdx * 438;
      const yBase = 20 + rowIdx * 168;
      const rows = col.items
        .map((it, r) => {
          const y = yBase + 64 + r * 30;
          return `<text x="${x + 20}" y="${y}" class="mono" font-size="12" font-weight="500" fill="${t.fg}">${esc(it.label)}</text>` +
            renderDots(x + 312, y - 4, it.dots, 8, col.accent, t.dotOff, 2.9, 10.5);
        })
        .join("\n    ");

      return `<rect x="${x}" y="${yBase}" width="422" height="154" rx="20" fill="${t.surfaceInner}" stroke="${t.borderSoft}" stroke-width="1" />` +
        `<circle cx="${x + 22}" cy="${yBase + 24}" r="3.8" fill="${col.accent}" />` +
        `<text x="${x + 33}" y="${yBase + 28}" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${t.muted}">${esc(col.title)}</text>` +
        `<line x1="${x + 20}" y1="${yBase + 40}" x2="${x + 402}" y2="${yBase + 40}" stroke="${t.borderSoft}" stroke-width="1" />` +
        `\n    ${rows}`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="362" viewBox="0 0 900 362" fill="none" role="img" aria-label="Tech Stack &amp; Telemetry">
  <defs>
    <clipPath id="sclip-${mode}">
      <rect x="2" y="2" width="896" height="358" rx="26" />
    </clipPath>
  </defs>
  <style>
    .mono { font-family: ui-monospace, 'Cascadia Code', 'JetBrains Mono', Consolas, monospace; }
  </style>
  <g clip-path="url(#sclip-${mode})">
    <rect x="2" y="2" width="896" height="358" rx="26" fill="${t.surface}" />
    ${colSvgs}
  </g>
  <rect x="2" y="2" width="896" height="358" rx="26" stroke="${t.border}" stroke-width="1.2" />
</svg>`;
}

async function main() {
  const stats = await fetchGitHubStats();
  console.log("Fetched GitHub stats:", stats);

  for (const mode of ["dark", "light"]) {
    fs.writeFileSync(path.join(OUT_DIR, `hero-${mode}.svg`), buildHeroSvg(mode, stats), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `stack-${mode}.svg`), buildStackSvg(mode), "utf8");
    for (const project of PROJECTS) {
      const stars = stats.repoStars[project.slug] || 0;
      fs.writeFileSync(
        path.join(OUT_DIR, `card-${project.slug}-${mode}.svg`),
        buildCardSvg(mode, project, stars),
        "utf8"
      );
    }
  }
  console.log(`Generated ${2 + 2 + PROJECTS.length * 2} Dot-Matrix SVGs in ${OUT_DIR}`);
}

main();
