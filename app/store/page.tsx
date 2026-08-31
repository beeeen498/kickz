"use client";

import { useEffect } from "react";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import StoreGrid from "@/components/store/StoreGrid/StoreGrid";


const Page = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <GlobalHeader />
      <StoreGrid />
    </>
  );
};

export default Page;
