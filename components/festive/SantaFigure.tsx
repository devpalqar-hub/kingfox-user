import styles from "./festive.module.css";

/**
 * Standing Santa in full attire, drawn as vector art (viewBox 220 x 360).
 * One arm waves, the other holds a small gift. Decorative only.
 */

/** Fluffy fur trim: overlapping circles along a line, deterministic jitter. */
const fur = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number,
  step = r * 0.9,
  key = "f",
) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(1, Math.round(len / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const jitter = Math.sin(i * 2.3 + x1) * r * 0.18;
    return (
      <circle
        key={`${key}${i}`}
        cx={x1 + (x2 - x1) * t + jitter * 0.4}
        cy={y1 + (y2 - y1) * t + jitter}
        r={r * (0.9 + 0.12 * Math.cos(i * 1.7))}
        fill="url(#santaFur)"
      />
    );
  });
};

export default function SantaFigure({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`${styles.santa} ${className}`}
      viewBox="0 0 220 360"
      width="220"
      height="360"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="santaCoat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8c0b1b" />
          <stop offset=".28" stopColor="#cf1c30" />
          <stop offset=".52" stopColor="#e8384c" />
          <stop offset="1" stopColor="#8c0b1b" />
        </linearGradient>
        <linearGradient id="santaSleeve" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e3293d" />
          <stop offset="1" stopColor="#9a0d1e" />
        </linearGradient>
        <radialGradient id="santaFur" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#f3f4f6" />
          <stop offset="1" stopColor="#d8dce2" />
        </radialGradient>
        <radialGradient id="santaBeard" cx=".45" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".75" stopColor="#eef0f3" />
          <stop offset="1" stopColor="#cfd4db" />
        </radialGradient>
        <radialGradient id="santaSkin" cx=".45" cy=".4" r=".65">
          <stop offset="0" stopColor="#ffe3cf" />
          <stop offset="1" stopColor="#eeac8c" />
        </radialGradient>
        <linearGradient id="santaBoot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d3d3d" />
          <stop offset="1" stopColor="#0b0b0b" />
        </linearGradient>
        <linearGradient id="santaGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2bd" />
          <stop offset=".5" stopColor="#e4b23d" />
          <stop offset="1" stopColor="#8a6410" />
        </linearGradient>
        <radialGradient id="santaGlove" cx=".35" cy=".3" r=".75">
          <stop offset="0" stopColor="#4a4a4a" />
          <stop offset="1" stopColor="#0d0d0d" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="110" cy="348" rx="66" ry="7" fill="#000" opacity=".16" />

      <g className={styles.santaBody}>
        {/* Trousers */}
        <rect x="80" y="286" width="22" height="32" fill="#a3121f" />
        <rect x="118" y="286" width="22" height="32" fill="#a3121f" />

        {/* Boots */}
        <path d="M78 318 h26 v18 q0 8 -8 8 h-34 q-8 0 -8 -6 q0 -8 12 -10 l12 -2 z" fill="url(#santaBoot)" />
        <path d="M142 318 h-26 v18 q0 8 8 8 h34 q8 0 8 -6 q0 -8 -12 -10 l-12 -2 z" fill="url(#santaBoot)" />
        <path d="M62 334 q8 -4 18 -4" stroke="#fff" strokeOpacity=".3" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M140 330 q10 0 18 4" stroke="#fff" strokeOpacity=".3" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {fur(76, 316, 106, 316, 6, 5, "bl")}
        {fur(114, 316, 144, 316, 6, 5, "br")}

        {/* Coat */}
        <path
          d="M74 146 C56 176 46 238 50 292 L170 292 C174 238 164 176 146 146 C136 138 124 134 110 134 C96 134 84 138 74 146 Z"
          fill="url(#santaCoat)"
        />

        {/* Front fur placket and hem */}
        {fur(110, 168, 110, 286, 6.5, 5.5, "pl")}
        {fur(50, 292, 170, 292, 8, 6.5, "hm")}

        {/* Belt with gold buckle */}
        <path d="M52 226 Q110 238 168 226 L168 244 Q110 256 52 244 Z" fill="#141414" />
        <path d="M52 229 Q110 241 168 229" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" fill="none" />
        <rect x="95" y="226" width="30" height="24" rx="4" fill="url(#santaGold)" />
        <rect x="101.5" y="231.5" width="17" height="13" rx="2" fill="#141414" />
        <rect x="108" y="231.5" width="3.5" height="13" fill="url(#santaGold)" />

        {/* Left arm hanging, holding a gift */}
        <g>
          <rect x="30" y="250" width="34" height="28" rx="3" fill="#2f9a57" />
          <rect x="30" y="250" width="34" height="6" fill="#000" opacity=".12" />
          <rect x="44" y="250" width="6" height="28" fill="url(#santaGold)" />
          <path d="M47 250 C40 240 32 242 34 248 C36 252 42 251 47 250 Z" fill="url(#santaGold)" />
          <path d="M47 250 C54 240 62 242 60 248 C58 252 52 251 47 250 Z" fill="url(#santaGold)" />
          <path
            d="M76 150 C60 160 50 196 48 232 L68 236 C70 206 76 182 88 168 Z"
            fill="url(#santaSleeve)"
          />
          {fur(46, 236, 70, 240, 6, 5, "cl")}
          <ellipse cx="58" cy="252" rx="11" ry="9" fill="url(#santaGlove)" />
          <path d="M50 250 q8 -4 16 0" stroke="#fff" strokeOpacity=".2" strokeWidth="1.5" fill="none" />
        </g>

        {/* Right arm, waving */}
        <g className={styles.santaWave}>
          <path
            d="M142 152 C160 150 176 132 184 104 L202 112 C194 142 174 168 150 174 Z"
            fill="url(#santaSleeve)"
          />
          {fur(182, 100, 204, 110, 6, 5, "cr")}
          <path
            d="M186 98 C182 84 186 68 198 66 C210 66 212 82 206 96 Z"
            fill="url(#santaGlove)"
          />
          <path
            d="M187 92 C180 90 177 82 181 77 C186 76 189 84 190 89 Z"
            fill="url(#santaGlove)"
          />
          <path d="M192 74 q5 -3 10 0" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" fill="none" />
        </g>

        {/* Shoulder fur collar */}
        {fur(82, 146, 138, 146, 6, 5, "co")}

        {/* Head */}
        <circle cx="110" cy="100" r="25" fill="url(#santaSkin)" />
        <circle cx="95" cy="106" r="6.5" fill="#f07f7f" opacity=".5" />
        <circle cx="125" cy="106" r="6.5" fill="#f07f7f" opacity=".5" />

        {/* Beard */}
        <path
          d="M82 96 C76 128 82 156 98 172 C102 178 106 182 110 184 C114 182 118 178 122 172 C138 156 144 128 138 96 C130 112 122 118 110 118 C98 118 90 112 82 96 Z"
          fill="url(#santaBeard)"
        />
        <g fill="none" stroke="#c9ced6" strokeWidth="1.4" strokeLinecap="round" opacity=".8">
          <path d="M92 132 q4 8 0 16" />
          <path d="M104 140 q4 10 0 22" />
          <path d="M116 140 q-4 10 0 22" />
          <path d="M128 132 q-4 8 0 16" />
          <path d="M110 156 q3 8 0 16" />
        </g>

        {/* Eyes, glasses, brows */}
        <path d="M98 97 q4 -4.5 8 0" stroke="#3b2a20" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M114 97 q4 -4.5 8 0" stroke="#3b2a20" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="102" cy="97" r="7.5" fill="#fff" fillOpacity=".12" stroke="url(#santaGold)" strokeWidth="1.6" />
        <circle cx="118" cy="97" r="7.5" fill="#fff" fillOpacity=".12" stroke="url(#santaGold)" strokeWidth="1.6" />
        <path d="M109.5 96 q0.5 -2 1 0" stroke="url(#santaGold)" strokeWidth="1.6" fill="none" />
        <ellipse cx="101" cy="86.5" rx="7.5" ry="3.2" fill="url(#santaFur)" />
        <ellipse cx="119" cy="86.5" rx="7.5" ry="3.2" fill="url(#santaFur)" />

        {/* Nose, moustache, smile */}
        <ellipse cx="110" cy="105" rx="5.5" ry="4.8" fill="#ee9a83" />
        <ellipse cx="108.5" cy="103.5" rx="1.8" ry="1.3" fill="#fff" opacity=".5" />
        <path d="M105 117 q5 4 10 0" stroke="#9b2c2c" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path
          d="M110 110 C104 106 93 105 86 113 C94 115 102 116 110 113 C118 116 126 115 134 113 C127 105 116 106 110 110 Z"
          fill="url(#santaBeard)"
          stroke="#d3d8df"
          strokeWidth=".8"
        />

        {/* Hat */}
        <path
          d="M86 80 C86 50 102 30 126 30 C148 30 162 46 168 64 C162 60 154 60 150 64 C146 54 138 50 130 52 C140 60 138 72 134 80 Z"
          fill="url(#santaCoat)"
        />
        <path d="M100 52 C106 40 116 36 126 36" stroke="#fff" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" fill="none" />
        {fur(86, 80, 134, 80, 7.5, 6, "hb")}
        <circle cx="168" cy="68" r="11" fill="url(#santaFur)" />
        <circle cx="164" cy="64" r="4" fill="#fff" />
      </g>
    </svg>
  );
}
