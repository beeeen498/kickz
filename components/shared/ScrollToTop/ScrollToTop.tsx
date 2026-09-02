"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

const ScrollToTop = () => {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};

export default ScrollToTop;
