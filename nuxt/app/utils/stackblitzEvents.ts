/**
 * GA4 event payloads for the StackBlitz paragraph's Run button and open links.
 *
 * Split out from ``useStackblitzTracking`` so the dispatch can be asserted
 * directly, for the same reason as ``relatedEvents``: nuxt-gtag swaps in a
 * no-op ``useGtagMock`` everywhere but production, and that auto-import cannot
 * be intercepted, so ``gtag`` is taken as a parameter instead.
 *
 * Each action is its own event name, so GA4's standard events report shows
 * runs and opens without a registered custom dimension. GA4 records the
 * article on every event as ``page_location`` already.
 */

/**
 * What the reader did: ``run`` loads the embed in the page, ``open`` follows a
 * link to the project on stackblitz.com.
 */
export type StackblitzAction = 'run' | 'open'

/**
 * Where an open link was: on the placeholder before the embed ran, or beside
 * the running frame.
 */
export type StackblitzPlacement = 'placeholder' | 'running'

/**
 * The gtag call signature used here, narrowed to ``'event'`` so nuxt-gtag's
 * generic ``Gtag`` stays assignable to it (see ``SponsorGtagFn``).
 */
export type StackblitzGtagFn =
  | ((command: 'event', name: string, params: Record<string, string | number>) => void)
  | undefined

/**
 * The project's path on StackBlitz, without the query, e.g.
 * ``/github/Decipher/demo-druxt-canvas``. The query only picks a file or a
 * view, so leaving it out keeps one project as one value.
 *
 * @param url - The project URL the author pasted into the paragraph.
 * @returns The URL's pathname, or the URL unchanged when it cannot be parsed.
 */
export function stackblitzProject(url: string): string {
  try {
    return new URL(url).pathname
  }
  catch {
    return url
  }
}

/**
 * Fire ``stackblitz_run`` or ``stackblitz_open``.
 *
 * Dispatches via gtag rather than pushing to ``window.dataLayer``: gtag.js
 * ignores queue entries that are not genuine ``arguments`` objects, which is
 * how ``sponsor_click`` once recorded nothing for 400 days.
 *
 * @param gtag - nuxt-gtag's dispatcher; undefined when GA4 is inactive.
 * @param action - Whether the reader ran the embed or opened the project.
 * @param url - The paragraph's project URL.
 * @param placement - For ``open``, which link was followed.
 */
export function trackStackblitz(
  gtag: StackblitzGtagFn,
  action: StackblitzAction,
  url: string,
  placement?: StackblitzPlacement,
): void {
  const params: Record<string, string> = { project: stackblitzProject(url) }
  if (placement) params.placement = placement
  gtag?.('event', `stackblitz_${action}`, params)
}
