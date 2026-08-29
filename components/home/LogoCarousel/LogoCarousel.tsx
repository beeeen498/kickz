"use client";

import Image from "next/image";
import styles from "./LogoCarousel.module.scss";

const logos = [
  "/assets/images/logo-carousel/adidas-logo.png",
  "/assets/images/logo-carousel/nike-logo.png",
  "/assets/images/logo-carousel/puma-logo.png",
  "/assets/images/logo-carousel/new-balance-logo.png",
  "/assets/images/logo-carousel/under-armor-logo.png",
  "/assets/images/logo-carousel/reebok-logo.png",
  "/assets/images/logo-carousel/vans-logo.png",
];

const LogoCarousel = () => {
  return (
    <div className={styles.carouselContainer}>
      <div className={styles.carouselTrack}>
        {[...logos, ...logos].map((logo, i) => (
          <div className={styles.logo} key={i}>
            <Image
              src={logo}
              alt="brand logo"
              width={120}
              height={70}
              className={styles.logoImg}
              priority={i < 5} 
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogoCarousel;