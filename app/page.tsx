"use client";

import { useRef, useState, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShoeType } from "@/types/index";

import Header from "@/components/home/HomepageHeader/HomepageHeader";
import Hero from "@/components/home/Hero/Hero";
import LogoCarousel from "@/components/home/LogoCarousel/LogoCarousel";
import FeaturedItems from "@/components/home/FeaturedItems/FeaturedItems";
import CreateTeaser from "@/components/home/CreateTeaser/CreateTeaser";
import useHeroAnimation from "@/hooks/useHeroAnimation";

gsap.registerPlugin(ScrollTrigger);

const Page = () => {
  const [lastPickedShoe, setLastPickedShoe] = useState<ShoeType | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // no open panel → no shoe
  const selectedShoe = activeIndex === null ? null : lastPickedShoe;

  const heroRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const ctxRef = useRef<gsap.Context | null>(null);

  // hero entrance animation
  const isAnimating = useRef(false);
  useHeroAnimation(heroRef, headerRef);

  // scroll-driven title animation
  useLayoutEffect(() => {
    if (activeIndex === null || !heroRef.current) return;

    const title = heroRef.current.querySelector<HTMLHeadingElement>(
      `[data-shoe-title="${activeIndex}"]`,
    );
    if (!title) return;

    // measure from the current window and build the animation; rebuilt when
    // the window height changes, which no longer closes the shoe (#37)
    const build = () => {
      ctxRef.current?.revert(); // title back to its start, so it measures right
      const rect = title.getBoundingClientRect();

      // where we want the title to end up (top-left of shoe viewer), in page
      // coordinates: the visitor may have scrolled before a rebuild
      const targetTop = window.innerHeight * 1 + 50;
      const targetCenterX = window.innerWidth / 2;
      const targetCenterY = targetTop;

      // title's current center point, in page coordinates
      const titleCenterX = rect.left + rect.width / 2;
      const titleCenterY = rect.top + window.scrollY + rect.height / 2;

      const xDistance = targetCenterX - titleCenterX;
      const yDistance = targetCenterY - titleCenterY;

      // store ctx so we can revert on cleanup
      ctxRef.current = gsap.context(() => {
        gsap.to(title, {
          x: xDistance,
          y: yDistance,
          fontSize: "68px",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "50% top",
            scrub: 1,
          },
        });
      });
    };

    // wait for the expand animation to finish
    const timeout = setTimeout(() => {
      build();
      window.addEventListener("resize", build);
    }, 600); // wait for shoe expand animation

    return () => {
      clearTimeout(timeout);
      window.removeEventListener("resize", build);
      ctxRef.current?.revert();
    };
  }, [activeIndex, selectedShoe]);

  return (
    <div
      style={{
        backgroundColor: selectedShoe ? selectedShoe.color : "#3ab0c2ff",
      }}
    >
      <Header ref={headerRef} />

      {/* hero + shoe viewer */}
      <Hero
        ref={heroRef}
        onShoeSelect={setLastPickedShoe}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        selectedShoe={selectedShoe}
        isAnimating={isAnimating}
      />

      {/* logo carousel */}
      <LogoCarousel />

      {/* featured items grid */}
      <FeaturedItems />

      {/* create your own teaser */}
      <CreateTeaser />
    </div>
  );
};

export default Page;
