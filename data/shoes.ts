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
    color: "#3ab0c2",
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
    color: "#E75872",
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
    color: "#6A6B6F",
    model: "/assets/3d-models/moon-boot.glb",
    description:
      "Neil Armstrong may have taken one small step for man, but the original Moon Boot took one giant leap for footwear. Inspired by the 1969 lunar landing, the inimitable Icon riffs on high-technology astronaut gear. It’s insulated, fitted with a lightweight mid sole and features suction pads on the rubber tread sole that offer serious ground control.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 185,
    featuredOrder: 1,
    featuredSize: "tall",
    brand: "Moon Boot",
  },
  {
    id: "adidas-superturf",
    name: "Adidas Superturf Adventure",
    img: "/assets/images/shoes/adidas-superturf.png",
    color: "#464841",
    model: "/assets/3d-models/adidas-superturf-adventure.glb",
    description:
      "The adidas Superturf Adventure x Sean Wotherspoon x Atmos, part of the Fall Winter 2021 campaign.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 160,
    featuredOrder: 2,
    brand: "Adidas",
  },
  {
    id: "yeezy-350-moonrock",
    name: "YEEZY 350 MOONROCK",
    img: "/assets/images/shoes/yeezy-boost-350-moonrock.png",
    color: "#9A9A8B",
    model: "/assets/3d-models/yeezy-boost-350-moonrock.glb",
    description:
      "The third colorway of the iconic Yeezy Boost 350, the Moonrock features a woven Primeknit upper in a grayish-brown hue with a translucent outsole. Boost cushioning delivers unmatched comfort underfoot.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 220,
    featuredOrder: 3,
    brand: "Yeezy",
  },
  {
    id: "new-balance-997",
    name: "NEW BALANCE 997",
    img: "/assets/images/shoes/new-balance-997.png",
    color: "#676B76",
    model: "/assets/3d-models/new-balance-997.glb",
    description:
      "Designed by Steven Smith, the made-in-USA New Balance 997 was first introduced in 1991. The silhouette is part of the premium 990 franchise, which was established in 1982 with the 990v1. Engineered with premium components throughout, the 997 is most recognizable for its accentuated toebox, which adds to the shoe’s speedy profile.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 180,
    featuredOrder: 4,
    brand: "New Balance",
  },
  {
    id: "nike-pegasus-36",
    name: "NIKE PEGASUS 36",
    img: "/assets/images/shoes/nike-air-zoom-pegasus-36.png",
    color: "#9BA2D3",
    model: "/assets/3d-models/nike-pegasus-36.glb",
    description:
      "The 36th chapter of Nike's legendary running line. Engineered mesh keeps it breathable, full-length Zoom Air delivers a smooth responsive ride, and exposed Flywire cables lock your foot in at speed.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 120,
    featuredOrder: 5,
    brand: "Nike",
  },
  {
    id: "puma-lace-rider-t",
    name: "Puma Lace Rider T",
    img: "/assets/images/shoes/puma-lace-rider-t.png",
    color: "#E3C396",
    model: "/assets/3d-models/puma-lace-rider-t.glb",
    description:
      "A modern take on PUMA's classic Rider silhouette. The lightweight IMEVA foam midsole delivers all-day comfort, while the textile upper and bold color blocking keep the retro-meets-streetwear look alive.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 90,
    brand: "Puma",
  },
  {
    id: "nike-pegasus-trail-2",
    name: "Nike Pegasus Trail 2",
    img: "/assets/images/shoes/nike-pegasus-trail-2.png",
    color: "#4AA89C",
    model: "/assets/3d-models/nike-pegasus-trail-2.glb",
    description:
      "Built for road-to-trail runners, the Pegasus Trail 2 pairs full-length Nike React foam with a rugged bike-tire-inspired outsole. A breathable mesh upper and neoprene collar keep debris out on any terrain.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 130,
    brand: "Nike",
  },
  {
    id: "yeezy-foam-desert-sand",
    name: "Yeezy Foam Desert Sand",
    img: "/assets/images/shoes/yeezy-foam-runner-desert-sand.png",
    color: "#D2B48C",
    model: "/assets/3d-models/yeezy-foam-runner-desert-sand.glb",
    description:
      "A futuristic slip-on crafted from a single piece of EVA foam blended with harvested algae. Sculpted vents provide airflow and a distinctive look, while the textured footbed delivers lightweight, barefoot comfort.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 90,
    brand: "Yeezy",
  },
  {
    id: "asics-gel-venture-8",
    name: "Asics Gel Venture 8",
    img: "/assets/images/shoes/asics-gel-venture-8.png",
    color: "#2C3E50",
    model: "/assets/3d-models/asics-gel-venture-8.glb",
    description:
      "Designed for the great outdoors, the Gel Venture 8 pairs a breathable mesh upper with rearfoot GEL cushioning for smooth shock absorption. Re-engineered outsole lugs grip trails, gravel, and city streets alike.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 70,
    brand: "Asics",
  },
  {
    id: "puma-rs-x-xtra-hot",
    name: "Puma Rs-X Xtra Hot",
    img: "/assets/images/shoes/puma-rs-x-xtra-hot.png",
    color: "#E63946",
    model: "/assets/3d-models/puma-rs-x-xtra-hot.glb",
    description:
      "A fiery update to PUMA's bulky RS series, the RS-X Xtra Hot features a chunky retro profile, dynamic fiery color overlays, and soft Running System cushioning for bold urban styling.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 110,
    brand: "Puma",
  },
  {
    id: "nike-tc-7900",
    name: "Nike TC 7900",
    img: "/assets/images/shoes/nike-tc-7900.png",
    color: "#F4F4F0",
    model: "/assets/3d-models/nike-tc-7900.glb",
    description:
      "Designed for everyday use, Nike's TC 7900 sneakers are built with a padded collar and thick foam cushioning offering all-day comfort. In an all-white colourway, they're embellished with the signature Swoosh logo to the sides, toe and heel for an instantly recognisable look.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 120,
    brand: "Nike",
  },
  {
    id: "vans-old-skool",
    name: "Vans Old Skool",
    img: "/assets/images/shoes/vans-old-skool.png",
    color: "#2E5A44",
    model: "/assets/3d-models/vans-old-skool.glb",
    description:
      "The first Vans shoe with the iconic Jazz side stripe, the Old Skool silhouette, was first released in 1977. Here, the low-top pair is reimagined in a green and white colourway and comes with a canvas and suede uppers.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 75,
    brand: "Vans",
  },
  {
    id: "nike-react-presto",
    name: "Nike React Presto",
    img: "/assets/images/shoes/nike-react-presto.png",
    color: "#7B2CBF",
    model: "/assets/3d-models/nike-react-presto.glb",
    description:
      "Fusing the stretchy, foot-hugging fit of the original 2000 Presto with bouncy Nike React foam technology. Features lightweight mesh, a translucent midfoot cage, and expressive color blocking.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 130,
    brand: "Nike",
  },
  {
    id: "new-balance-2002r",
    name: "New Balance 2002R x Salehe Bembury",
    img: "/assets/images/shoes/new-balance-2002r.png",
    color: "#D9531E",
    model: "/assets/3d-models/new-balance-2002r.glb",
    description:
      "A high-profile collaboration inspired by Antelope Canyon, featuring hairy burnt-orange suede, breathable mesh, shearling logos, and an N-ergy shock-absorbing outsole for premium comfort.",
    sizes: [38, 39, 40, 41, 42, 43, 44, 45],
    price: 150,
    brand: "New Balance",
  },
];
