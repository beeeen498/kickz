import { ShoeType } from "@/types";

export const shoes: ShoeType[] = [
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
  },
];
