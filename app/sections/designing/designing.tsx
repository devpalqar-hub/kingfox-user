"use client"
import FestiveBackdrop, { festiveHostClass } from "@/components/festive/FestiveBackdrop";
import { FESTIVE_SEASON } from "@/lib/festive";
import styles from "./designing.module.css";
// Try Shirt instead of Hanger for a cleaner apparel look
import { Shirt, Palette, ShoppingBag } from "lucide-react";
import Link from "next/link";

const Designing = () => {
  const steps = [
    {
      icon: <Shirt size={32} />,
      title: "1. SELECT FIT",
      description: "Choose from Oversized, Relaxed, or Regular fits.",
    },
    {
      icon: <Palette size={32} />,
      title: "2. CUSTOMIZE",
      description: "Upload art or use our editor to place elements.",
    },
    {
      icon: <ShoppingBag size={32} />,
      title: "3. ORDER",
      description: "We print with premium tech and ship to you.",
    },
  ];

  return (
    <section
      id="designing-section"
      className={`${styles.container} ${FESTIVE_SEASON ? festiveHostClass : ""}`}
    >
      {FESTIVE_SEASON && (
        <FestiveBackdrop
          gifts={[
            { sprite: "giftGreen", side: "left", inset: "5vw", drop: 70, size: 64 },
            { sprite: "giftRed", side: "left", inset: "11vw", drop: 26, size: 48, desktopOnly: true },
            { sprite: "giftRed", side: "right", inset: "6vw", drop: 118, size: 62 },
            { sprite: "giftNavy", side: "right", inset: "12vw", drop: 44, size: 50, desktopOnly: true },
          ]}
        />
      )}
      <header className={styles.header}>
        <p className={styles.subtext}>UNLOCK YOUR CREATIVITY</p>
        <h1 className={styles.title}>
          DESIGN YOUR OWN <span className={styles.badge}>TEE</span>
        </h1>
      </header>

      <div className={styles.grid}>
        {steps.map((step, index) => (
          <div key={index} className={styles.stepCard}>
            <div className={styles.iconWrapper}>{step.icon}</div>
            <h3 className={styles.stepTitle}>{step.title}</h3>
            <p className={styles.stepDescription}>{step.description}</p>
          </div>
        ))}
      </div>

      <Link
        className={styles.ctaButton}
        // onClick={() => {
        //   const phoneNumber = "918129882245"; 
        //   const message = encodeURIComponent(
        //     "Hi, I want to design my own tee 👕",
        //   );

        //   window.open(`https://wa.me/${phoneNumber}?text=${message}`, "_blank");
        // }}
        href="/design-studio/select"
      >
        START DESIGNING NOW
      </Link>
    </section>
  );
};

export default Designing;
