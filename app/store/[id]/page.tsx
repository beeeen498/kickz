"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { shoes } from "@/data/shoes";
import GlobalHeader from "@/components/shared/GlobalHeader/GlobalHeader";
import ItemView from "@/components/store/ItemView/ItemView";

const Page = () => {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // ─── Find shoe by id ──────────────────────────────
  const shoe = shoes.find((s) => s.id === id);

  if (!shoe) {
    return (
      <>
        <GlobalHeader />
        <div style={{ padding: "100px 5%", textAlign: "center" }}>
          <h1>Shoe not found</h1>
        </div>
      </>
    );
  }

  return (
    <>
      <GlobalHeader />
      <ItemView shoe={shoe} />
    </>
  );
};

export default Page;
