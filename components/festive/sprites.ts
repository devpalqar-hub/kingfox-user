/**
 * Hand-drawn SVG artwork for the festive gift shower.
 * Each sprite is rasterised once (at 2x its largest drawn size) and then
 * stamped onto a canvas, so the shower stays sharp and cheap to animate.
 * Gradient ids only need to be unique within one sprite: every sprite is a
 * separate image.
 */

const svg = (body: string, viewBox = "0 0 128 128") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="${viewBox}">${body}</svg>`;

type GiftColors = {
  box: [string, string];
  lid: [string, string];
  ribbon: [string, string];
};

const gift = ({ box, lid, ribbon }: GiftColors) =>
  svg(`
  <defs>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${box[1]}"/>
      <stop offset=".45" stop-color="${box[0]}"/>
      <stop offset="1" stop-color="${box[1]}"/>
    </linearGradient>
    <linearGradient id="l" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${lid[0]}"/>
      <stop offset="1" stop-color="${lid[1]}"/>
    </linearGradient>
    <linearGradient id="r" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${ribbon[1]}"/>
      <stop offset=".5" stop-color="${ribbon[0]}"/>
      <stop offset="1" stop-color="${ribbon[1]}"/>
    </linearGradient>
    <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${ribbon[0]}"/>
      <stop offset="1" stop-color="${ribbon[1]}"/>
    </linearGradient>
  </defs>
  <rect x="20" y="56" width="88" height="62" rx="5" fill="url(#b)"/>
  <rect x="20" y="56" width="88" height="8" fill="#000" opacity=".14"/>
  <rect x="14" y="40" width="100" height="20" rx="5" fill="url(#l)"/>
  <rect x="14" y="40" width="100" height="5" rx="2.5" fill="#fff" opacity=".22"/>
  <rect x="56" y="40" width="16" height="78" fill="url(#r)"/>
  <rect x="56" y="56" width="16" height="4" fill="#000" opacity=".12"/>
  <path d="M64 42 C52 18 26 18 30 32 C33 42 50 44 64 42 Z" fill="url(#rv)"/>
  <path d="M64 42 C76 18 102 18 98 32 C95 42 78 44 64 42 Z" fill="url(#rv)"/>
  <path d="M64 42 C55 27 40 25 39 32 C39 37 52 41 64 42 Z" fill="#000" opacity=".16"/>
  <path d="M64 42 C73 27 88 25 89 32 C89 37 76 41 64 42 Z" fill="#000" opacity=".16"/>
  <path d="M62 44 L50 64 L57 62 L60 70 L64 46 Z" fill="url(#rv)"/>
  <path d="M66 44 L78 64 L71 62 L68 70 L64 46 Z" fill="url(#rv)"/>
  <ellipse cx="64" cy="42" rx="8" ry="7" fill="${ribbon[0]}"/>
  <ellipse cx="62" cy="40" rx="3.5" ry="2.5" fill="#fff" opacity=".45"/>
`);

const bauble = (light: string, mid: string, dark: string) =>
  svg(`
  <defs>
    <radialGradient id="g" cx=".36" cy=".34" r=".72">
      <stop offset="0" stop-color="${light}"/>
      <stop offset=".45" stop-color="${mid}"/>
      <stop offset="1" stop-color="${dark}"/>
    </radialGradient>
    <linearGradient id="c" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8a6a1f"/>
      <stop offset=".5" stop-color="#f6dc8a"/>
      <stop offset="1" stop-color="#8a6a1f"/>
    </linearGradient>
  </defs>
  <path d="M64 8 a8 8 0 1 1 -0.01 0" fill="none" stroke="#c9a54a" stroke-width="3"/>
  <circle cx="64" cy="74" r="44" fill="url(#g)"/>
  <path d="M24 70 Q64 88 104 70" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4"/>
  <path d="M27 84 Q64 102 101 84" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5"/>
  <ellipse cx="48" cy="54" rx="12" ry="7" fill="#fff" opacity=".55" transform="rotate(-35 48 54)"/>
  <circle cx="40" cy="66" r="2.6" fill="#fff" opacity=".7"/>
  <rect x="53" y="22" width="22" height="14" rx="3" fill="url(#c)"/>
  <rect x="53" y="22" width="22" height="3" rx="1.5" fill="#fff" opacity=".4"/>
`);

const candyCane = svg(`
  <defs>
    <pattern id="s" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <rect width="14" height="14" fill="#fbfbf8"/>
      <rect width="6" height="14" fill="#d1182c"/>
      <rect x="9" width="1.6" height="14" fill="#2f8f4e"/>
    </pattern>
    <linearGradient id="h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".25"/>
      <stop offset=".35" stop-color="#fff" stop-opacity=".55"/>
      <stop offset=".55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </linearGradient>
  </defs>
  <path d="M54 120 V44 A20 20 0 0 1 94 44 V54" fill="none" stroke="url(#s)" stroke-width="16" stroke-linecap="round"/>
  <path d="M54 120 V44" fill="none" stroke="url(#h)" stroke-width="16" stroke-linecap="round"/>
`);

const star = svg(`
  <defs>
    <radialGradient id="g" cx=".45" cy=".4" r=".7">
      <stop offset="0" stop-color="#fff6cf"/>
      <stop offset=".4" stop-color="#ffd34d"/>
      <stop offset="1" stop-color="#c98a0b"/>
    </radialGradient>
  </defs>
  <path d="M64 10 L78.5 45 L116 48.5 L87.5 73 L96 110 L64 90.5 L32 110 L40.5 73 L12 48.5 L49.5 45 Z"
        fill="url(#g)" stroke="#a86f05" stroke-width="2" stroke-linejoin="round"/>
  <path d="M64 10 L64 90.5 M12 48.5 L87.5 73 M116 48.5 L40.5 73" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
  <path d="M64 22 L72 44 L64 48 Z" fill="#fff" opacity=".45"/>
`);

const snowflake = svg(`
  <g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    ${[0, 60, 120, 180, 240, 300]
      .map(
        (a) => `<g transform="rotate(${a} 64 64)">
      <path d="M64 64 V14"/>
      <path d="M64 30 L52 20 M64 30 L76 20"/>
      <path d="M64 46 L54 38 M64 46 L74 38"/>
    </g>`,
      )
      .join("")}
    <circle cx="64" cy="64" r="7"/>
  </g>
  <g fill="none" stroke="#bfe3ff" stroke-width="1.6" stroke-linecap="round" opacity=".9">
    ${[0, 60, 120, 180, 240, 300]
      .map((a) => `<path d="M64 64 V18" transform="rotate(${a} 64 64)"/>`)
      .join("")}
  </g>
`);

const peppermint = svg(`
  <defs>
    <radialGradient id="g" cx=".4" cy=".35" r=".75">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#e6e6e0"/>
    </radialGradient>
  </defs>
  <path d="M10 64 L22 52 L22 76 Z" fill="#e8e8e2" stroke="#c9c9c0" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M118 64 L106 52 L106 76 Z" fill="#e8e8e2" stroke="#c9c9c0" stroke-width="1.5" stroke-linejoin="round"/>
  <circle cx="64" cy="64" r="42" fill="url(#g)"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315]
    .map(
      (a) =>
        `<path d="M64 64 Q60 40 64 22 Q76 34 72 60 Z" fill="#d1182c" transform="rotate(${a} 64 64)"/>`,
    )
    .join("")}
  <circle cx="64" cy="64" r="42" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="2"/>
  <ellipse cx="50" cy="46" rx="12" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 50 46)"/>
`);

const holly = svg(`
  <defs>
    <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3fa35c"/>
      <stop offset="1" stop-color="#14532d"/>
    </linearGradient>
    <radialGradient id="be" cx=".35" cy=".3" r=".7">
      <stop offset="0" stop-color="#ff8a8a"/>
      <stop offset=".5" stop-color="#e01b2f"/>
      <stop offset="1" stop-color="#7a0a14"/>
    </radialGradient>
  </defs>
  <path d="M60 66 C46 60 40 52 30 54 C34 46 28 40 20 40 C26 34 22 26 14 24 C28 18 44 26 50 36 C54 30 58 34 58 40 C64 46 62 56 60 66 Z" fill="url(#lf)"/>
  <path d="M60 66 C36 44 26 34 14 24" fill="none" stroke="#a7e3b6" stroke-opacity=".6" stroke-width="2"/>
  <path d="M68 66 C82 60 88 52 98 54 C94 46 100 40 108 40 C102 34 106 26 114 24 C100 18 84 26 78 36 C74 30 70 34 70 40 C64 46 66 56 68 66 Z" fill="url(#lf)"/>
  <path d="M68 66 C92 44 102 34 114 24" fill="none" stroke="#a7e3b6" stroke-opacity=".6" stroke-width="2"/>
  <circle cx="56" cy="76" r="12" fill="url(#be)"/>
  <circle cx="74" cy="76" r="12" fill="url(#be)"/>
  <circle cx="65" cy="92" r="12" fill="url(#be)"/>
`);

export const SPRITE_SOURCES = {
  giftRed: gift({
    box: ["#e2283b", "#8f0f1c"],
    lid: ["#f04252", "#b3172a"],
    ribbon: ["#ffe08a", "#c99a2e"],
  }),
  giftGreen: gift({
    box: ["#2f9a57", "#14532d"],
    lid: ["#3fb36a", "#1d6b3a"],
    ribbon: ["#ff5a68", "#b3172a"],
  }),
  giftWhite: gift({
    box: ["#ffffff", "#d9dde3"],
    lid: ["#ffffff", "#e5e8ec"],
    ribbon: ["#ff4152", "#a8101f"],
  }),
  giftNavy: gift({
    box: ["#27406e", "#101d38"],
    lid: ["#34548c", "#1a2c52"],
    ribbon: ["#ffe08a", "#c99a2e"],
  }),
  baubleRed: bauble("#ff8b8b", "#e01b2f", "#6d0812"),
  baubleGold: bauble("#fff3c4", "#e8b93a", "#7c5a0c"),
  baubleGreen: bauble("#9be3b0", "#2f9a57", "#0f3d22"),
  candyCane,
  star,
  snowflake,
  peppermint,
  holly,
} as const;

export type SpriteName = keyof typeof SPRITE_SOURCES;

let cache: Promise<Record<SpriteName, HTMLImageElement>> | null = null;

/** Decode every sprite once; later calls reuse the same images. */
export const loadSprites = () => {
  if (cache) return cache;
  const entries = Object.entries(SPRITE_SOURCES) as [SpriteName, string][];
  cache = Promise.all(
    entries.map(
      ([name, source]) =>
        new Promise<[SpriteName, HTMLImageElement]>((resolve, reject) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => resolve([name, img]);
          img.onerror = reject;
          img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
        }),
    ),
  ).then(
    (pairs) =>
      Object.fromEntries(pairs) as Record<SpriteName, HTMLImageElement>,
  );
  cache.catch(() => {
    cache = null;
  });
  return cache;
};
