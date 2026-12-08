"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./WinterHero.module.css";
import { launchGiftShower, preloadGiftShower } from "./giftShower";

/** How far the cane can be dragged, and how far counts as a "pull". */
const MAX_PULL = 120;
const TRIGGER_PULL = 48;

export default function CandyCanePull() {
  const rigRef = useRef<HTMLDivElement>(null);
  const caneRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ startY: number; pull: number; moved: boolean } | null>(
    null,
  );
  const [state, setState] = useState<"idle" | "dragging" | "release">("idle");
  const [pulledOnce, setPulledOnce] = useState(false);
  const settleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    preloadGiftShower();
    return () => window.clearTimeout(settleTimer.current);
  }, []);

  const setPull = (px: number) => {
    rigRef.current?.style.setProperty("--pull", `${px}px`);
  };

  const fire = () => {
    const rect = caneRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPulledOnce(true);
    void launchGiftShower({
      x: rect.left + rect.width / 2,
      y: rect.bottom - rect.height * 0.15,
    });
  };

  const release = (shouldFire: boolean) => {
    setState("release");
    setPull(0);
    if (shouldFire) fire();
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => setState("idle"), 900);
  };

  /** Tap / keyboard: play a short pull-and-release on the user's behalf. */
  const autoPull = () => {
    setState("dragging");
    setPull(TRIGGER_PULL + 24);
    window.setTimeout(() => release(true), 170);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, pull: 0, moved: false };
    setState("dragging");
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dy = Math.max(0, e.clientY - d.startY);
    if (dy > 4) d.moved = true;
    // Rubber-band: easy at first, stiffer the further it goes.
    d.pull = MAX_PULL * (1 - Math.exp(-dy / MAX_PULL));
    setPull(d.pull);
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      autoPull();
      return;
    }
    release(d.pull >= TRIGGER_PULL);
  };

  const onPointerCancel = () => {
    drag.current = null;
    release(false);
  };

  // Keyboard activation arrives as a click with detail === 0.
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) autoPull();
  };

  return (
    <div
      ref={rigRef}
      className={`${styles.caneRig} ${styles[`cane_${state}`]}`}
    >
      <span className={styles.cord} aria-hidden="true" />

      <button
        ref={caneRef}
        type="button"
        className={styles.caneButton}
        aria-label="Pull the candy cane for a festive surprise"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      >
        <CandyCaneArt />
      </button>

      <span
        className={`${styles.pullHint} ${pulledOnce ? styles.pullHintHidden : ""}`}
        aria-hidden="true"
      >
        Pull me
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path
            d="M5 1v8M1.5 5.5 5 9l3.5-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  );
}

/** Upside-down candy cane (crook at the bottom) with a ribbon bow and holly. */
function CandyCaneArt() {
  return (
    <svg
      className={styles.caneSvg}
      viewBox="0 0 72 172"
      width="72"
      height="172"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="ccStripes"
          width="15"
          height="15"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-36)"
        >
          <rect width="15" height="15" fill="#fbfaf6" />
          <rect width="6.5" height="15" fill="#c8102e" />
          <rect x="9.5" width="1.6" height="15" fill="#2f8f4e" />
        </pattern>
        <linearGradient
          id="ccShade"
          x1="21.5"
          y1="0"
          x2="36.5"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".6" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id="ccBow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef3346" />
          <stop offset="1" stopColor="#8f0c1d" />
        </linearGradient>
        <linearGradient id="ccLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#43a862" />
          <stop offset="1" stopColor="#14532d" />
        </linearGradient>
        <radialGradient id="ccBerry" cx=".35" cy=".3" r=".7">
          <stop offset="0" stopColor="#ff9a9a" />
          <stop offset=".5" stopColor="#e01b2f" />
          <stop offset="1" stopColor="#7a0a14" />
        </radialGradient>
        <radialGradient id="ccGold" cx=".35" cy=".3" r=".7">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".55" stopColor="#e8b93a" />
          <stop offset="1" stopColor="#8a6410" />
        </radialGradient>
      </defs>

      {/* Cane body: shaft hangs down, crook curls at the bottom. */}
      <path
        d="M29 26 V132 A17 17 0 0 0 63 132 V118"
        fill="none"
        stroke="url(#ccStripes)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M29 26 V132"
        fill="none"
        stroke="url(#ccShade)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M24.5 132 A21.5 21.5 0 0 0 67.5 132"
        fill="none"
        stroke="#fff"
        strokeOpacity=".4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M36 132 A10 10 0 0 0 56 132"
        fill="none"
        stroke="#000"
        strokeOpacity=".18"
        strokeWidth="3"
      />

      {/* Holly leaves behind the bow */}
      <path
        d="M29 20 C20 12 12 14 6 10 C8 16 4 19 2 22 C9 22 12 26 12 30 C17 26 24 26 29 20 Z"
        fill="url(#ccLeaf)"
      />
      <path
        d="M29 20 C38 12 46 14 52 10 C50 16 54 19 56 22 C49 22 46 26 46 30 C41 26 34 26 29 20 Z"
        fill="url(#ccLeaf)"
      />

      {/* Ribbon bow */}
      <path d="M29 18 C20 4 6 6 9 16 C11 23 22 22 29 18 Z" fill="url(#ccBow)" />
      <path
        d="M29 18 C38 4 52 6 49 16 C47 23 36 22 29 18 Z"
        fill="url(#ccBow)"
      />
      <path d="M27.5 20 L20 38 L24.5 36 L26 41 L30 21 Z" fill="url(#ccBow)" />
      <path d="M30.5 20 L38 38 L33.5 36 L32 41 L28 21 Z" fill="url(#ccBow)" />
      <path
        d="M13 13 C17 10 22 12 25 16"
        fill="none"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="29" cy="18" r="5" fill="url(#ccGold)" />

      {/* Berries */}
      <circle cx="21" cy="25" r="3.4" fill="url(#ccBerry)" />
      <circle cx="37" cy="25" r="3.4" fill="url(#ccBerry)" />
    </svg>
  );
}
