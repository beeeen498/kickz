"use client";

import { useRef, useLayoutEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { shoes } from "@/data/shoes";
import ShoeCard from "@/components/shared/ShoeCard/ShoeCard";
import styles from "./FeaturedItems.module.scss";

gsap.registerPlugin(ScrollTrigger);

const FeaturedItems = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;

    const cards = sectionRef.current.querySelectorAll("[data-shoe-card]");
    
    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          {
            y: 80,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
              end: "bottom -20%",
              toggleActions: "play reverse play reverse",
            },
            delay: i * 0.1,
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // ─── Get featured shoes, sorted by display order ─────
  const featuredShoes = shoes
    .filter((s) => s.featuredOrder !== undefined)
    .sort((a, b) => a.featuredOrder! - b.featuredOrder!);

  return (
    <section className={styles.featuredSection} ref={sectionRef} id="featured">
      {/* ─── Section header ──────────────────────────── */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>New Drops</h2>
        <p className={styles.sectionSubtitle}>
          Fresh kicks just landed — don&apos;t sleep on these.
        </p>
      </div>

      {/* ─── Bento grid ──────────────────────────────── */}
      <div className={styles.grid}>
        {featuredShoes.map((shoe) => (
          <ShoeCard
            key={shoe.id}
            shoe={shoe}
            className={`
              ${shoe.featuredSize === "tall" ? styles.cardTall : ""}
              ${shoe.featuredSize === "wide" ? styles.cardWide : ""}
            `}
          />
        ))}
      </div>

      {/* ─── View All button ───────────────────────────── */}
      <div className={styles.viewAllWrapper}>
        <Link href="/store" className={styles.viewAllBtn}>
          View All
        </Link>
      </div>
    </section>
  );
};

export default FeaturedItems;
