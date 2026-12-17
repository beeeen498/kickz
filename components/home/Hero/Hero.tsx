"use client";

import { forwardRef, useRef, useState, RefObject, useEffect } from "react";
import { gsap } from "gsap";
import { shoes } from "@/data/shoes";
import { ShoeType } from "@/types";
import { FaArrowDownLong } from "react-icons/fa6";
import Shoe from "@/components/home/Shoe/Shoe";
import AddToCartBtn from "@/components/shared/AddToCartBtn/AddToCartBtn";
import styles from "./Hero.module.scss";

interface HeroProps {
  onShoeSelect: (shoe: ShoeType) => void;
  activeIndex: number | null;
  setActiveIndex: (i: number | null) => void;
  selectedShoe: ShoeType | null;
  isAnimating: RefObject<boolean>;
}

const isMobile = () => window.innerWidth <= 600;

// ─── Get hero shoes, sorted by display order ─────────
const heroShoes = shoes
  .filter((s) => s.heroOrder !== undefined)
  .sort((a, b) => a.heroOrder! - b.heroOrder!);

const Hero = forwardRef<HTMLDivElement, HeroProps>(
  (
    { onShoeSelect, activeIndex, setActiveIndex, selectedShoe, isAnimating },
    ref,
  ) => {
    const shoeRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [selectedSizes, setSelectedSizes] = useState<number[]>([]);

    const expandShoe = (index: number) => {
      document.body.style.overflow = "hidden";

      heroShoes.forEach((_, i) => {
        const shoe = shoeRefs.current[i];
        if (!shoe) return;
        const img = shoe.querySelector<HTMLImageElement>(
          `.${styles.shoeImage}`,
        );

        if (i === index) {
          // active shoe — expand
          if (isMobile()) {
            gsap.to(shoe, {
              height: "100vh",
              flex: "none",
              duration: 0.5,
              ease: "power2.out",
              onComplete: () => {
                setTimeout(() => {
                  document.body.style.overflow = "";
                }, 100);
              },
            });
          } else {
            gsap.to(shoe, {
              width: "100%",
              duration: 0.5,
              ease: "power2.out",
              onComplete: () => {
                setTimeout(() => {
                  document.body.style.overflow = "";
                }, 100);
              },
            });
          }
          gsap.to(img, { rotation: -30, duration: 0.5, ease: "none" });
          shoe.style.overflow = "visible";
        } else {
          // inactive shoes — collapse
          if (isMobile()) {
            gsap.to(shoe, {
              height: 0,
              flex: "none",
              duration: 0.5,
              ease: "power2.out",
            });
          } else {
            gsap.to(shoe, { width: 0, duration: 0.5, ease: "power2.out" });
          }
          shoe.style.overflow = "hidden";
        }
      });
    };

    const resetShoes = () => {
      heroShoes.forEach((_, i) => {
        const shoe = shoeRefs.current[i];
        if (!shoe) return;
        const img = shoe.querySelector<HTMLImageElement>(
          `.${styles.shoeImage}`,
        );

        if (isMobile()) {
          gsap.to(shoe, {
            height: `${100 / heroShoes.length}%`,
            duration: 0.5,
            ease: "power2.out",
            onComplete: () => {
              shoe.style.height = "";
              shoe.style.flex = "";
            },
          });
        } else {
          gsap.to(shoe, {
            width: `${100 / heroShoes.length}%`,
            duration: 0.5,
            ease: "power2.out",
            onComplete: () => {
              shoe.style.width = `${100 / heroShoes.length}%`;
            },
          });
        }
        gsap.to(img, { rotation: 0, duration: 0.5, ease: "none" });
        shoe.style.overflow = "hidden";
      });
    };

    const toggleSize = (size: number) => {
      setSelectedSizes((prev) =>
        prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
      );
    };

    const handleClick = (index: number) => {
      // disable expand on tablet and smaller
      if (window.innerWidth <= 800) return;

      if (isAnimating.current) return;

      if (activeIndex === index) {
        setActiveIndex(null);
        resetShoes();
        setSelectedSizes([]);
      } else {
        // scroll to top first, then expand
        window.scrollTo({ top: 0, behavior: "smooth" });

        // wait for scroll to finish, then run expand
        const checkScroll = setInterval(() => {
          if (window.scrollY === 0) {
            clearInterval(checkScroll);
            setActiveIndex(index);
            expandShoe(index);
            onShoeSelect(heroShoes[index]);
          }
        }, 50);
      }
    };

    // reset hero when the window width changes while a shoe is open. Height
    // only changes (a tablet toolbar hiding while scrolling, a browser panel
    // at the bottom) leave it open: the layout depends on the width (#37)
    useEffect(() => {
      let lastWidth = window.innerWidth;
      const handleResize = () => {
        const widthChanged = window.innerWidth !== lastWidth;
        lastWidth = window.innerWidth;
        if (activeIndex === null || !widthChanged) return;

        setActiveIndex(null);
        setSelectedSizes([]);
        // the open animation unlocks scrolling when it ends; it is stopped
        // below, so unlock here
        document.body.style.overflow = "";

        heroShoes.forEach((_, i) => {
          const shoe = shoeRefs.current[i];
          if (!shoe) return;
          const img = shoe.querySelector<HTMLImageElement>(
            `.${styles.shoeImage}`,
          );

          // stop an open animation still running, or it would overwrite the
          // reset below (#37)
          gsap.killTweensOf(shoe);
          if (img) gsap.killTweensOf(img);

          shoe.style.width = `${100 / heroShoes.length}%`;
          shoe.style.height = "";
          shoe.style.flex = "";
          shoe.style.overflow = "hidden";
          if (img) {
            gsap.set(img, { rotation: 0, y: 0 });
          }
        });
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, [activeIndex, setActiveIndex]);

    return (
      <section
        className={styles.heroContainer}
        ref={ref}
        id="hero"
        style={{ height: selectedShoe ? "200vh" : "100vh" }}
      >
        {/* shoe panels (top half) */}
        <div className={styles.panelsWrapper}>
          {/* arrow icon */}
          <FaArrowDownLong
            style={{ opacity: activeIndex !== null ? 1 : 0 }}
            size={40}
            className={styles.arrowIcon}
          />

          {heroShoes.map((shoe, index) => (
            <div
              key={shoe.name}
              ref={(el) => {
                shoeRefs.current[index] = el;
              }}
              className={styles.shoeItem}
              style={{
                backgroundColor: shoe.color,
                width: `${100 / heroShoes.length}%`,
              }}
              onClick={() => handleClick(index)}
            >
              <div className={styles.shoeImageWrapper}>
                <img
                  src={shoe.img}
                  alt={shoe.name}
                  className={styles.shoeImage}
                  onMouseEnter={(e) => {
                    if (window.innerWidth <= 800) return;
                    gsap.to(e.currentTarget, { y: -20, duration: 0.5 });
                  }}
                  onMouseLeave={(e) => {
                    if (window.innerWidth <= 800) return;
                    gsap.to(e.currentTarget, { y: 0, duration: 0.5 });
                  }}
                />
              </div>
              <h2 className={styles.shoeTitle} data-shoe-title={index}>
                {shoe.name}
              </h2>
            </div>
          ))}
        </div>

        {/* 3d shoe viewer (bottom half) — only when a shoe is selected */}
        {selectedShoe?.model && (
          <div className={styles.shoeViewer}>
            {/* left — 3d model */}
            <Shoe shoe={selectedShoe} />

            {/* right — product info */}
            <div className={styles.productInfo}>
              <p className={styles.productPrice}>${selectedShoe.price}</p>
              <p className={styles.productDescription}>
                {selectedShoe.description}
              </p>

              {/* size selection */}
              <div className={styles.sizeSection}>
                <p className={styles.sizeLabel}>Select Size</p>
                <div className={styles.sizeGrid}>
                  {selectedShoe.sizes.map((size) => (
                    <button
                      key={size}
                      className={`${styles.sizeBtn} ${selectedSizes.includes(size) ? styles.sizeBtnActive : ""}`}
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* add to cart */}
              <AddToCartBtn shoe={selectedShoe} selectedSizes={selectedSizes} />
            </div>
          </div>
        )}
      </section>
    );
  },
);

Hero.displayName = "Hero";
export default Hero;
