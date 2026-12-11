"use client";

import { Suspense, useEffect } from "react";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import StoreGrid from "@/components/store/StoreGrid/StoreGrid";

const Page = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <GlobalHeader />
      {/* StoreGrid reads the URL (useSearchParams): Next requires a Suspense
          boundary around it on a static page, or the build fails */}
      <Suspense>
        <StoreGrid />
      </Suspense>
    </>
  );
};

export default Page;
