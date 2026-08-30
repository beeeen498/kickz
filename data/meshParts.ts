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
    name: "Sunset",
    colors: {
      sole: "#DFBF6B",
      midSole: "#D26F42",
      outsole: "#D64B6C",
      sides: "#D64B6C",
      swoosh: "#5E2975",
      laces: "#DFBF6B",
      tongue: "#D26F42",
      rim: "#922C60",
      mudGuard: "#D64B6C",
      central: "#922C60",
      backDown: "#5E2975",
      backSquare: "#5E2975",
      backMid: "#922C60",
      backTop: "#922C60",
      tongueTag: "#5E2975",
      tongueLogo: "#5E2975",
      jordanLogo: "#5E2975",
      soleLogo: "#D26F42",
      eyeletsTop: "#5E2975",
      bottomEyelets: "#922C60",
      seams: "#DFBF6B",
      circle: "#922C60",
      ventHoles: "#D64B6C",
      tubes: "#D26F42",
    },
  },
  {
    name: "Smoke",
    colors: {
      sole: "#5878A0",
      midSole: "#9B9E9E",
      outsole: "#5878A0",
      sides: "#D7D7CE",
      swoosh: "#4a4a4a",
      laces: "#B5B5B3",
      tongue: "#d0d0d0",
      rim: "#797C7C",
      mudGuard: "#ABACAA",
      central: "#D7D7CE",
      backDown: "#777777",
      backSquare: "#777777",
      backMid: "#6F6F6F",
      backTop: "#D7D7CE",
      tongueTag: "#b0b0b0",
      tongueLogo: "#777777",
      jordanLogo: "#BCBDB9",
      soleLogo: "#212731",
      eyeletsTop: "#A4A4A4",
      bottomEyelets: "#A4A4A4",
      seams: "#797C7C",
      circle: "#5878A0",
      ventHoles: "#D7D7CE",
      tubes: "#5878A0",
    },
  },
  {
    name: "Desert",
    colors: {
      sole: "#DCC68C",
      midSole: "#DCC68C",
      outsole: "#DCC68C",
      sides: "#000000",
      swoosh: "#d24b00",
      laces: "#000000",
      tongue: "#000000",
      rim: "#000000",
      mudGuard: "#000000",
      central: "#000000",
      backDown: "#d24b00",
      backSquare: "#d24b00",
      backMid: "#d24b00",
      backTop: "#000000",
      tongueTag: "#000000",
      tongueLogo: "#d24b00",
      jordanLogo: "#000000",
      soleLogo: "#DCC68C",
      eyeletsTop: "#000000",
      bottomEyelets: "#000000",
      seams: "#9c692a",
      circle: "#DCC68C",
      ventHoles: "#d24b00",
      tubes: "#DCC68C",
    },
  },
  {
    name: "Shadow",
    colors: {
      sole: "#000000",
      midSole: "#ffffff",
      outsole: "#000000",
      sides: "#ffffff",
      swoosh: "#999692",
      laces: "#000000",
      tongue: "#000000",
      rim: "#ffffff",
      mudGuard: "#000000",
      central: "#000000",
      backDown: "#999692",
      backSquare: "#999692",
      backMid: "#999692",
      backTop: "#000000",
      tongueTag: "#000000",
      tongueLogo: "#000000",
      jordanLogo: "#000000",
      soleLogo: "#000000",
      eyeletsTop: "#000000",
      bottomEyelets: "#000000",
      seams: "#818181ff",
      circle: "#000000",
      ventHoles: "#999692",
      tubes: "#000000",
    },
  },
];
