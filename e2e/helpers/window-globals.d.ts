// Values the e2e tests store on `window` inside the browser page
// (page.evaluate code runs in the page, so it can't share test variables)
export {};

declare global {
  interface Window {
    /** navigation.spec: set before a click; a full reload removes it */
    __noReload?: boolean;
    /** recordCanvasCoverage: share of the 3D canvas covered, per frame */
    __coverage: number[];
    /** hero twitch test: label position inside the canvas, per frame */
    __labelOffsets: number[][];
    /** hero twitch test: keep recording while true */
    __recording: boolean;
  }
}
