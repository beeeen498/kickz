export interface ShoeType {
  id: string;
  name: string;
  brand: string;
  img: string;
  color: string;
  model: string;
  description: string;
  sizes: number[];
  price: number;

  // ─── Homepage placement ─────────────────────────────
  heroOrder?: number;
  featuredOrder?: number;
  featuredSize?: "tall" | "wide";
}
