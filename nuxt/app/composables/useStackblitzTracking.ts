import type { StackblitzAction, StackblitzPlacement } from '~/utils/stackblitzEvents'
import { trackStackblitz } from '~/utils/stackblitzEvents'

/**
 * Composable for tracking StackBlitz demo runs and opens in GA4.
 *
 * Mirrors ``useRelatedTracking``: ``useGtag()`` is called during setup so the
 * returned ``track`` is a plain function, safe to call from a click handler
 * outside Nuxt's context. ``gtag`` is a no-op on the server and whenever GA4
 * is inactive (dev, preview).
 *
 * @returns An object with ``track``, which fires ``stackblitz_run`` or
 *   ``stackblitz_open``.
 */
export function useStackblitzTracking(): {
  track: (action: StackblitzAction, url: string, placement?: StackblitzPlacement) => void
} {
  const { gtag } = useGtag()

  /**
   * Fire ``stackblitz_run`` or ``stackblitz_open``.
   *
   * @param action - Whether the reader ran the embed or opened the project.
   * @param url - The paragraph's project URL.
   * @param placement - For ``open``, which link was followed.
   */
  function track(action: StackblitzAction, url: string, placement?: StackblitzPlacement) {
    trackStackblitz(gtag, action, url, placement)
  }

  return { track }
}
