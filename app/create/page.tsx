"use client";

import { useEffect } from "react";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import ShoeCustomizer from "@/components/create/ShoeCustomizer/ShoeCustomizer";

const Page = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <GlobalHeader />
      <ShoeCustomizer />
    </>
  );
};

export default Page;
