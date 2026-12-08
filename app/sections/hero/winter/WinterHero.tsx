"use client";

import Image from "next/image";
import Link from "next/link";

import CandyCanePull from "./CandyCanePull";
import Snowfall from "./Snowfall";
import styles from "./WinterHero.module.css";

export default function WinterHero() {
  return (
    <section className={styles.hero} aria-labelledby="winter-hero-title">
      <Image
        src="/winter-hero.webp"
        alt="Santa walking through a snowy mountain village in an oversized black tee and cargo pants"
        fill
        priority
        sizes="100vw"
        className={styles.bg}
      />
      <div className={styles.scrim} aria-hidden="true" />
      <Snowfall className={styles.snow} />

      <div className={styles.content}>
        <p
          className={`${styles.eyebrow} ${styles.reveal}`}
          style={{ "--d": "0.05s" } as React.CSSProperties}
        >
          <SnowflakeGlyph />
          The Winter Drop · 2026
        </p>

        <h1
          id="winter-hero-title"
          className={`${styles.title} ${styles.reveal}`}
          style={{ "--d": "0.15s" } as React.CSSProperties}
        >
          Santa&rsquo;s
          <br />
          <span className={styles.titleAccent}>Off&#8209;Duty</span>
          <br />
          Fit.
        </h1>

        <p
          className={`${styles.sub} ${styles.reveal}`}
          style={{ "--d": "0.3s" } as React.CSSProperties}
        >
          Oversized tees &amp; relaxed cargos made for cosy winter days.
          <span className={styles.subAccent}> The festive edit is here.</span>
        </p>

        <div
          className={`${styles.ctaRow} ${styles.reveal}`}
          style={{ "--d": "0.42s" } as React.CSSProperties}
        >
          <Link href="/products" className={styles.ctaPrimary}>
            Shop the Winter Drop
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link href="/design-studio/select" className={styles.ctaSecondary}>
            Customize Your Tee
          </Link>
        </div>

        {/* <p
          className={`${styles.note} ${styles.reveal}`}
          style={{ "--d": "0.55s" } as React.CSSProperties}
        >
          <span className={styles.noteDot} aria-hidden="true" />
          Free shipping on every winter order
        </p> */}
      </div>

      <CandyCanePull />
    </section>
  );
}

function SnowflakeGlyph() {
  return (
    <svg
      className={styles.eyebrowIcon}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
        <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M3.6 10.2l3.1-.5-1.2-2.9M20.4 13.8l-3.1.5 1.2 2.9M5.5 17.1l1.2-2.9-3.1-.5M18.5 6.9l-1.2 2.9 3.1.5" />
      </g>
    </svg>
  );
}
