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
  {
    name: "mudGuard",
    label: "Mud Guard",
    color: DEFAULT_COLOR,
    camera: FRONT_RIGHT,
  },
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


// ─── Preset color themes ─────────────────────────────────
export interface Preset {
  name: string;
  colors: Record<string, string>; // mesh name → hex color
}

export const presets: Preset[] = [
  {
    name: "Chicago",
    colors: {
      sole: "#242325",
      midSole: "#ffffff",
      outsole: "#242325",
      sides: "#242325",
      swoosh: "#000000",
      laces: "#242325",
      tongue: "#ffffff",
      rim: "#ffffff",
      mudGuard: "#9F2837",
      central: "#9F2837",
      backDown: "#9F2837",
      backSquare: "#9F2837",
      backMid: "#9F2837",
      backTop: "#242325",
      tongueTag: "#242325",
      tongueLogo: "#9F2837",
      jordanLogo: "#242325",
      soleLogo: "#242325",
      eyeletsTop: "#242325",
      bottomEyelets: "#242325",
      seams: "#ffffff",
      circle: "#242325",
      ventHoles: "#242325",
      tubes: "#242325",
    },
  },
  {
    name: "Royal",
    colors: {
      sole: "#ffffff",
      midSole: "#ffffff",
      outsole: "#ffffff",
      sides: "#ffffff",
      swoosh: "#000000",
      laces: "#ffffff",
      tongue: "#ffffff",
      rim: "#ffffff",
      mudGuard: "#ffffff",
      central: "#0057b8",
      backDown: "#0057b8",
      backSquare: "#0057b8",
      backMid: "#0057b8",
      backTop: "#0057b8",
      tongueTag: "#000000",
      tongueLogo: "#000000",
      jordanLogo: "#000000",
      soleLogo: "#0057b8",
      eyeletsTop: "#000000",
      bottomEyelets: "#000000",
      seams: "#ffffff",
      circle: "#000000",
      ventHoles: "#ffffff",
      tubes: "#ffffff",
    },
  },
  {
    name: "Shadow",
    colors: {
      sole: "#ffffff",
      midSole: "#ffffff",
      outsole: "#333333",
      sides: "#ffffff",
      swoosh: "#555555",
      laces: "#ffffff",
      tongue: "#ffffff",
      rim: "#cccccc",
      mudGuard: "#ffffff",
      central: "#555555",
      backDown: "#555555",
      backSquare: "#555555",
      backMid: "#555555",
      backTop: "#555555",
      tongueTag: "#555555",
      tongueLogo: "#555555",
      jordanLogo: "#555555",
      soleLogo: "#555555",
      eyeletsTop: "#555555",
      bottomEyelets: "#555555",
      seams: "#cccccc",
      circle: "#555555",
      ventHoles: "#ffffff",
      tubes: "#ffffff",
    },
  },
  {
    name: "Bred",
    colors: {
      sole: "#ffffff",
      midSole: "#ffffff",
      outsole: "#cc0000",
      sides: "#000000",
      swoosh: "#000000",
      laces: "#000000",
      tongue: "#000000",
      rim: "#cc0000",
      mudGuard: "#000000",
      central: "#000000",
      backDown: "#cc0000",
      backSquare: "#cc0000",
      backMid: "#cc0000",
      backTop: "#cc0000",
      tongueTag: "#cc0000",
      tongueLogo: "#cc0000",
      jordanLogo: "#cc0000",
      soleLogo: "#cc0000",
      eyeletsTop: "#000000",
      bottomEyelets: "#000000",
      seams: "#000000",
      circle: "#000000",
      ventHoles: "#000000",
      tubes: "#000000",
    },
  },
  {
    name: "Pine Green",
    colors: {
      sole: "#ffffff",
      midSole: "#ffffff",
      outsole: "#ffffff",
      sides: "#ffffff",
      swoosh: "#000000",
      laces: "#ffffff",
      tongue: "#ffffff",
      rim: "#ffffff",
      mudGuard: "#ffffff",
      central: "#2d6a4f",
      backDown: "#2d6a4f",
      backSquare: "#2d6a4f",
      backMid: "#2d6a4f",
      backTop: "#2d6a4f",
      tongueTag: "#000000",
      tongueLogo: "#000000",
      jordanLogo: "#000000",
      soleLogo: "#2d6a4f",
      eyeletsTop: "#000000",
      bottomEyelets: "#000000",
      seams: "#ffffff",
      circle: "#000000",
      ventHoles: "#ffffff",
      tubes: "#ffffff",
    },
  },
];
