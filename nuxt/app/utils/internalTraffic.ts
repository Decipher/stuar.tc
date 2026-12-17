/**
 * Marking your own visits as internal traffic in GA4.
 *
 * GA4's "internal traffic" data filter does not match on IP. It matches the
 * ``traffic_type`` event parameter equalling ``internal``; the IP rules under
 * Admin > Data streams are only one way of stamping that parameter. On a
 * dynamic residential IP those rules silently stop matching after a lease
 * renewal, and nothing reports that they have, so this sets the parameter from
 * the browser instead.
 *
 * The opt-in is per browser and persisted, toggled by visiting any page with
 * ``?internal=1`` (and cleared with ``?internal=0``). A query parameter rather
 * than a UI control because it has to be settable on a phone or a second
 * browser without shipping a visible toggle to every reader.
 */

/** localStorage key holding the internal-traffic opt-in for this browser. */
export const INTERNAL_TRAFFIC_KEY = 'sc:ga-internal-traffic'

/**
 * The one gtag command used here. Narrowed to `'set'` rather than `string` so
 * nuxt-gtag's generic `Gtag` signature, whose command is constrained to its own
 * command union, remains assignable to it.
 */
export type GtagFn = ((command: 'set', params: Record<string, string>) => void) | undefined

/**
 * Read the opt-in, applying any ``?internal=`` override first.
 *
 * @param win - The window to read location and storage from.
 * @returns Whether this browser is opted in to internal-traffic marking.
 */
export function resolveInternalTraffic(win: Window): boolean {
  try {
    const param = new URLSearchParams(win.location.search).get('internal')
    if (param === '1') win.localStorage.setItem(INTERNAL_TRAFFIC_KEY, '1')
    else if (param === '0') win.localStorage.removeItem(INTERNAL_TRAFFIC_KEY)
    return win.localStorage.getItem(INTERNAL_TRAFFIC_KEY) === '1'
  }
  catch {
    // Storage can throw when cookies are blocked or in a sandboxed context.
    // An analytics preference is never worth breaking the page over.
    return false
  }
}

/**
 * Flag this browser's subsequent GA4 hits as internal traffic, if opted in.
 *
 * Uses ``set`` rather than ``config`` so the parameter applies to every later
 * command, including the first ``page_view``. That ordering is why the calling
 * plugin runs with ``enforce: 'pre'``: a ``set`` queued after nuxt-gtag's
 * ``config`` would leave the first hit of the session unflagged, and the first
 * hit is the one most likely to be a self-visit.
 *
 * @param win - The window whose dataLayer receives the command.
 * @param gtag - nuxt-gtag's dispatcher, or undefined when GA4 is inactive.
 * @returns Whether the internal-traffic flag was applied.
 */
export function applyInternalTraffic(win: Window, gtag: GtagFn): boolean {
  if (!resolveInternalTraffic(win)) return false
  // nuxt-gtag's gtag() no-ops against a missing queue, and this runs before its
  // plugin has created one.
  win.dataLayer = win.dataLayer || []
  gtag?.('set', { traffic_type: 'internal' })
  return true
}
