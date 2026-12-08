import { SPRITE_SOURCES, type SpriteName } from "./sprites";
import styles from "./festive.module.css";

export type HangingGift = {
  sprite: SpriteName;
  side: "left" | "right";
  /** Distance from that side, e.g. "1.2vw" or "24px". */
  inset: string;
  /** Length of the hanging string in px. */
  drop: number;
  /** Rendered box size in px. */
  size?: number;
  /** Seconds; staggers the sway so gifts don't move in lockstep. */
  delay?: number;
  /** Hide on screens narrower than 1100px. */
  desktopOnly?: boolean;
};

const spriteUrl = (name: SpriteName) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SPRITE_SOURCES[name])}`;

/**
 * Decorative layer for a festive section: faint slanted red stripes,
 * a candy-cane band along the top and a few gifts hanging from it.
 * The parent must carry `festiveHost` (see festiveHostClass).
 */
export default function FestiveBackdrop({ gifts = [] }: { gifts?: HangingGift[] }) {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.stripes} />
      <div className={styles.candyBand} />
      {gifts.map((g, i) => (
        <div
          key={i}
          className={`${styles.gift} ${g.desktopOnly ? styles.hideBelowLg : ""}`}
          style={
            {
              [g.side]: g.inset,
              "--drop": `${g.drop}px`,
              "--size": `${g.size ?? 54}px`,
              "--sway-delay": `${-(g.delay ?? i * 0.7)}s`,
              "--sway-dur": `${3.6 + ((i * 0.53) % 1.4)}s`,
            } as React.CSSProperties
          }
        >
          <span className={styles.giftString} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.giftImg} src={spriteUrl(g.sprite)} alt="" />
        </div>
      ))}
    </div>
  );
}

export const festiveHostClass = styles.host;
