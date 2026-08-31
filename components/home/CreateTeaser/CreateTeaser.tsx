"use client";

import { useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import styles from "./CreateTeaser.module.scss";

gsap.registerPlugin(ScrollTrigger);

const CreateTeaser = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  // ─── Scroll-triggered entrance animations ──────────
  useLayoutEffect(() => {
    if (!sectionRef.current) return;

    const image = sectionRef.current.querySelector(`.${styles.imageWrapper}`);
    const content = sectionRef.current.querySelector(`.${styles.content}`);

    const ctx = gsap.context(() => {
      // image slides in from the left
      gsap.fromTo(
        image,
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play reverse play reverse",
          },
        },
      );

      // text slides in from the right
      gsap.fromTo(
        content,
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "bottom 20%",
            toggleActions: "play reverse play reverse",
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.section} ref={sectionRef}>
      {/* ─── Shoe image (left side) ──────────────────── */}
      <div className={styles.imageWrapper}>
        <img
          src="/assets/images/create-teaser/custom-shoe.png"
          alt="Custom shoe with multiple colorways"
          className={styles.shoeImage}
        />
      </div>

      {/* ─── Text + CTA (right side) ─────────────────── */}
      <div className={styles.content}>
        <p className={styles.label}>Custom Studio</p>
        <h2 className={styles.headline}>Design Your Own</h2>
        <p className={styles.description}>
          Pick your colors, name your shoe, and make it yours. No two pairs are
          the same.
        </p>
        <Link href="/create" scroll={true} className={styles.ctaBtn}>
          Start Creating
        </Link>
      </div>
    </section>
  );
};

export default CreateTeaser;
