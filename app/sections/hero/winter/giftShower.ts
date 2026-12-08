import { loadSprites, type SpriteName } from "@/components/festive/sprites";

/**
 * One-shot festive shower on a temporary full-screen canvas.
 * Gifts, baubles and candy burst out of the candy cane and tumble
 * (cartwheel) across the screen while snow and ribbon confetti fall.
 * The canvas removes itself once every particle has left the screen.
 */

type Kind = "sprite" | "flake" | "ribbon";

type Particle = {
  kind: Kind;
  sprite?: SpriteName;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  gravity: number;
  drag: number;
  terminal: number;
  sway: number;
  swayPhase: number;
  flip: number;
  color: string;
  delay: number;
  alpha: number;
};

const HEAVY: SpriteName[] = [
  "giftRed",
  "giftGreen",
  "giftWhite",
  "giftNavy",
  "giftRed",
  "giftGreen",
  "baubleRed",
  "baubleGold",
  "baubleGreen",
  "candyCane",
  "peppermint",
  "star",
  "holly",
];

const RIBBON_COLORS = ["#d1182c", "#f2c14e", "#2f9a57", "#ffffff", "#e8b93a"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

let active = 0;
const MAX_CONCURRENT = 3;

export async function launchGiftShower(origin: { x: number; y: number }) {
  if (typeof window === "undefined" || active >= MAX_CONCURRENT) return;

  let sprites: Awaited<ReturnType<typeof loadSprites>>;
  try {
    sprites = await loadSprites();
  } catch {
    return;
  }

  active += 1;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const small = W < 640;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "1200",
  } satisfies Partial<CSSStyleDeclaration>);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    active -= 1;
    return;
  }
  ctx.scale(dpr, dpr);

  const scale = small ? 0.75 : 1;
  const count = (n: number) =>
    Math.round(n * (small ? 0.6 : 1) * (reduced ? 0.4 : 1));
  const spinOf = (max: number) => (reduced ? 0 : rand(-max, max));
  const particles: Particle[] = [];

  const base = (p: Partial<Particle>): Particle => ({
    kind: "sprite",
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 40,
    rot: rand(0, Math.PI * 2),
    spin: 0,
    gravity: 0.32,
    drag: 0.992,
    terminal: 9,
    sway: 0,
    swayPhase: rand(0, Math.PI * 2),
    flip: rand(0, Math.PI * 2),
    color: "#fff",
    delay: 0,
    alpha: 1,
    ...p,
  });

  // 1) Burst out of the cane: thrown left/down in a fan, tumbling hard.
  for (let i = 0; i < count(34); i++) {
    const angle = rand(Math.PI * 0.55, Math.PI * 1.15); // left and slightly up/down
    const speed = rand(7, 17) * scale;
    particles.push(
      base({
        sprite: pick(HEAVY),
        x: origin.x + rand(-8, 8),
        y: origin.y + rand(-8, 8),
        vx: Math.cos(angle) * speed,
        vy: -Math.abs(Math.sin(angle)) * speed * 0.55 - rand(1, 4),
        size: rand(34, 62) * scale,
        spin: spinOf(0.22),
        delay: rand(0, 6),
      }),
    );
  }

  // 2) Rain of gifts across the whole width.
  for (let i = 0; i < count(46); i++) {
    particles.push(
      base({
        sprite: pick(HEAVY),
        x: rand(-20, W + 20),
        y: rand(-140, -40),
        vx: rand(-1.4, 1.4),
        vy: rand(1, 4),
        size: rand(30, 58) * scale,
        spin: spinOf(0.14),
        gravity: 0.16,
        terminal: rand(5.5, 8.5),
        delay: rand(0, 90),
      }),
    );
  }

  // 3) Snow: crystal flakes plus soft dots, slow and swaying.
  for (let i = 0; i < count(70); i++) {
    const crystal = Math.random() < 0.45;
    particles.push(
      base({
        kind: "flake",
        sprite: crystal ? "snowflake" : undefined,
        x: rand(0, W),
        y: rand(-H * 0.4, -10),
        vx: rand(-0.4, 0.4),
        vy: rand(0.6, 1.6),
        size: crystal ? rand(14, 28) * scale : rand(2, 5),
        spin: spinOf(0.03),
        gravity: 0.02,
        terminal: rand(1.2, 2.6),
        sway: rand(0.4, 1.2),
        delay: rand(0, 120),
        alpha: rand(0.65, 1),
      }),
    );
  }

  // 4) Ribbon confetti that flips in 3D as it falls.
  for (let i = 0; i < count(70); i++) {
    const fromCane = Math.random() < 0.5;
    const angle = rand(Math.PI * 0.6, Math.PI * 1.2);
    const speed = rand(6, 14) * scale;
    particles.push(
      base({
        kind: "ribbon",
        x: fromCane ? origin.x : rand(0, W),
        y: fromCane ? origin.y : rand(-80, -10),
        vx: fromCane ? Math.cos(angle) * speed : rand(-1, 1),
        vy: fromCane ? -Math.abs(Math.sin(angle)) * speed * 0.6 : rand(1, 3),
        size: rand(7, 12),
        spin: spinOf(0.18),
        gravity: 0.12,
        drag: 0.985,
        terminal: rand(2.5, 4),
        sway: rand(0.3, 0.9),
        color: pick(RIBBON_COLORS),
        delay: fromCane ? rand(0, 8) : rand(0, 80),
      }),
    );
  }

  let last = performance.now();
  let elapsed = 0;

  const frame = (now: number) => {
    // dt normalised to 60fps, clamped so a background tab doesn't teleport particles.
    const dt = Math.min((now - last) / (1000 / 60), 3);
    last = now;
    elapsed += dt;
    ctx.clearRect(0, 0, W, H);

    let alive = 0;
    for (const p of particles) {
      if (p.delay > elapsed) {
        alive++;
        continue;
      }
      if (p.y > H + 80 || p.x < -160 || p.x > W + 160) continue;
      alive++;

      p.vy = Math.min(p.vy + p.gravity * dt, p.terminal);
      p.vx *= Math.pow(p.drag, dt);
      p.swayPhase += 0.035 * dt;
      p.x += (p.vx + Math.sin(p.swayPhase) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      p.flip += 0.12 * dt;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === "ribbon") {
        // Scale on one axis to fake a 3D flip.
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 5, p.size, (p.size * 2) / 5);
      } else if (p.sprite) {
        const img = sprites[p.sprite];
        ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (alive > 0 && elapsed < 60 * 14) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
      active -= 1;
    }
  };

  requestAnimationFrame(frame);
}

/** Warm the sprite cache early so the first pull has no decode delay. */
export const preloadGiftShower = () => {
  void loadSprites().catch(() => undefined);
};
