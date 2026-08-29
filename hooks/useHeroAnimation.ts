import { useLayoutEffect, RefObject } from "react";
import { gsap } from "gsap";
import heroStyles from "@/components/home/Hero/Hero.module.scss";

const useHeroAnimation = (
  heroRef: RefObject<HTMLDivElement | null>,
  headerRef: RefObject<HTMLElement | null>,
) => {
  useLayoutEffect(() => {
    if (!heroRef.current || !headerRef.current) return;

    // block all clicks during entrance animation
    heroRef.current.style.pointerEvents = "none";

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay: 0.5,
        onComplete: () => {
          // re-enable clicks after animation ends
          if (heroRef.current) {
            heroRef.current.style.pointerEvents = "";
          }
        },
      });

      // slide shoe panels in from the right
      tl.from(heroRef.current!.querySelectorAll(`.${heroStyles.shoeItem}`), {
        xPercent: 100,
        duration: 1,
        ease: "power3.out",
        stagger: -0.1,
      });

      // header drops in from above
      tl.from(headerRef.current, {
        y: -200,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
        onComplete: () => {
          gsap.set(headerRef.current, { clearProps: "all" });
        },
      });

      // shoe images fly in from opposite sides
      tl.from(
        heroRef.current!.querySelectorAll(`.${heroStyles.shoeImage}`),
        {
          x: (i, _t, list) => (i === list.length - 1 ? 1000 : -1000),
          scale: 3,
          duration: 1.5,
          ease: "power3.out",
        },
        "<",
      );

      // shoe titles fly in from opposite sides
      tl.from(
        heroRef.current!.querySelectorAll(`.${heroStyles.shoeTitle}`),
        {
          x: (i, _t, list) => (i === list.length - 1 ? 1000 : -1000),
          duration: 1.5,
          ease: "power3.out",
        },
        "<",
      );

      // after all the entrance animations, allow content to overflow
      tl.set(heroRef.current, { overflow: "visible" });
      tl.set(
        heroRef.current!.querySelectorAll(`.${heroStyles.panelsWrapper}`),
        { overflow: "visible" },
        "<",
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);
};

export default useHeroAnimation;
