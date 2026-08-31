// ─── All shoes — single source of truth ──────────────────
// heroOrder:     position in homepage hero panels
// featuredOrder: position in "New Drops" bento grid
// featuredSize:  "tall" or "wide" for bento grid layout

import { ShoeType } from "@/types";

export const shoes: ShoeType[] = [
  // ─── Hero shoes ────────────────────────────────────────
  {
    id: "hawaii",
    name: "HAWAII",
    img: "/assets/images/shoes/nike-hawaii.png",
    color: "#3ab0c2ff",
    model: "/assets/3d-models/nike-dunk-hawaii.glb",
    description:
      "Inspired by the islands, the Nike Dunk Hawaii brings tropical vibes with bold colors and premium leather.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 130,
    heroOrder: 1,
    brand: "Nike",
  },
  {
    id: "air-jordan",
    name: "JORDAN",
    img: "/assets/images/shoes/air-jordan-1.png",
    color: "#e75872ff",
    model: "/assets/3d-models/air-jordan-1.glb",
    description:
      "The iconic Air Jordan 1. Born on the court, worn on the streets. A timeless classic that never goes out of style.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 180,
    heroOrder: 2,
    brand: "Air Jordan",
  },
  {
    id: "dunk-low",
    name: "DUNK LOW",
    img: "/assets/images/shoes/nike-dusty-olive.png",
    color: "#DFD3B6",
    model: "/assets/3d-models/nike-dusty-olive.glb",
    description:
      "The Nike Dunk Low Dusty Olive offers a clean, earthy look with smooth leather and a comfortable low-top fit.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 120,
    heroOrder: 3,
    brand: "Nike",
  },

  // ─── Featured shoes ───────────────────────────────────
  {
    id: "moon-boot",
    name: "MOON BOOT",
    img: "/assets/images/shoes/moon-boot.png",
    color: "#ffffff",
    model: "",
    description: "",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 200,
    featuredOrder: 1,
    featuredSize: "tall",
    brand: "Moon Boot",
  },
  {
    id: "puma-axis",
    name: "PUMA AXIS",
    img: "/assets/images/shoes/puma-axis.png",
    color: "#ffffff",
    model: "",
    description: "",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 110,
    featuredOrder: 2,
    brand: "Puma",
  },
  {
    id: "yeezy-350",
    name: "YEEZY 350",
    img: "/assets/images/shoes/yeezy-boost-350-moonrock.png",
    color: "#ffffff",
    model: "",
    description: "",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 230,
    featuredOrder: 3,
    brand: "Yeezy",
  },
  {
    id: "new-balance-997",
    name: "NEW BALANCE 997",
    img: "/assets/images/shoes/new-balance-997.png",
    color: "#ffffff",
    model: "",
    description: "",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 130,
    featuredOrder: 4,
    brand: "New Balance",
  },
  {
    id: "nike-pegasus",
    name: "NIKE PEGASUS",
    img: "/assets/images/shoes/nike-air-zoom-pegasus-36.png",
    color: "#ffffff",
    model: "",
    description: "",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 120,
    featuredOrder: 5,
    brand: "Nike",
  },
];
