// ─── Mesh parts for the custom shoe builder ──────────────
// Maps each GLB mesh name to a readable label + camera position

export interface MeshPart {
  name: string; // mesh name from GLB file
  label: string; // display name in the UI
  color: string; // current hex color
  camera: [number, number, number]; // where to place the camera [x, y, z]
}

// ─── Default grey for all parts ──────────────────────────
const DEFAULT_COLOR = "#808080";

// ─── Camera position shortcuts ───────────────────────────
const FRONT = [0, 0, 7] as [number, number, number];
const BACK = [0, 0, -7] as [number, number, number];
const TOP = [0, 7, 0] as [number, number, number];
const BOTTOM = [0, -7, 0] as [number, number, number];
const LEFT = [-7, 0, 0] as [number, number, number];
const RIGHT = [7, 0, 0] as [number, number, number];
const FRONT_TOP = [0, 4, 5.5] as [number, number, number];
const BACK_TOP = [0, 4, -5.5] as [number, number, number];
const FRONT_RIGHT = [4, 1, 5.5] as [number, number, number];

export const getDefaultParts = (): MeshPart[] => [
  { name: "sole", label: "Sole", color: DEFAULT_COLOR, camera: BOTTOM },
  { name: "midSole", label: "Midsole", color: DEFAULT_COLOR, camera: RIGHT },
  { name: "outsole", label: "Outsole", color: DEFAULT_COLOR, camera: BOTTOM },
  { name: "sides", label: "Sides", color: DEFAULT_COLOR, camera: RIGHT },
  { name: "swoosh", label: "Swoosh", color: DEFAULT_COLOR, camera: RIGHT },
  { name: "laces", label: "Laces", color: DEFAULT_COLOR, camera: FRONT_TOP },
  { name: "tongue", label: "Tongue", color: DEFAULT_COLOR, camera: FRONT_TOP },
  { name: "rim", label: "Rim", color: DEFAULT_COLOR, camera: BACK_TOP },
  { name: "mudGuard", label: "Mud Guard", color: DEFAULT_COLOR, camera: FRONT_RIGHT },
  {
    name: "central",
    label: "Central Panel",
    color: DEFAULT_COLOR,
    camera: RIGHT,
  },
  { name: "backDown", label: "Back Lower", color: DEFAULT_COLOR, camera: BACK },
  {
    name: "backSquare",
    label: "Back Square",
    color: DEFAULT_COLOR,
    camera: BACK,
  },
  { name: "backMid", label: "Back Mid", color: DEFAULT_COLOR, camera: BACK },
  {
    name: "backTop",
    label: "Back Top",
    color: DEFAULT_COLOR,
    camera: BACK_TOP,
  },
  {
    name: "tongueTag",
    label: "Tongue Tag",
    color: DEFAULT_COLOR,
    camera: BACK_TOP,
  },
  {
    name: "tongueLogo",
    label: "Tongue Logo",
    color: DEFAULT_COLOR,
    camera: FRONT_TOP,
  },
  {
    name: "jordanLogo",
    label: "Jordan Logo",
    color: DEFAULT_COLOR,
    camera: RIGHT,
  },
  {
    name: "soleLogo",
    label: "Sole Logo",
    color: DEFAULT_COLOR,
    camera: BOTTOM,
  },
  {
    name: "eyeletsTop",
    label: "Top Eyelets",
    color: DEFAULT_COLOR,
    camera: FRONT_RIGHT,
  },
  {
    name: "bottomEyelets",
    label: "Bottom Eyelets",
    color: DEFAULT_COLOR,
    camera: RIGHT,
  },
  { name: "seams", label: "Seams", color: DEFAULT_COLOR, camera: RIGHT },
  { name: "circle", label: "Circle", color: DEFAULT_COLOR, camera: BOTTOM },
  {
    name: "ventHoles",
    label: "Vent Holes",
    color: DEFAULT_COLOR,
    camera: FRONT_RIGHT,
  },
  { name: "tubes", label: "Tubes", color: DEFAULT_COLOR, camera: BOTTOM },
];
