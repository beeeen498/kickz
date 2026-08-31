export interface ShoeType {
  id: string;
  name: string;
  img: string;
  color: string;
  model: string;
  description: string;
  sizes: number[];
  price: number;

  // ─── Homepage placement ─────────────────────────────
  heroOrder?: number; // position in hero panels (1, 2, 3…)
  featuredOrder?: number; // position in "New Drops" grid (1, 2, 3…)
  featuredSize?: "tall" | "wide"; // bento grid card size
}
