import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false while rendering on the server (and during hydration), true in the
 * browser. For things that only exist in the browser, like portals to
 * document.body, without an extra render from setState in an effect.
 */
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
