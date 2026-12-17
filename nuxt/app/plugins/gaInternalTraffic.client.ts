/**
 * Flags this browser's GA4 hits as internal traffic when opted in via
 * `?internal=1`.
 *
 * See app/utils/internalTraffic.ts for the behaviour and why it exists.
 *
 * `enforce: 'pre'` is load-bearing: the `set` command has to be queued before
 * nuxt-gtag's `config`, which is what triggers the session's first `page_view`.
 */
export default defineNuxtPlugin({
  name: 'ga-internal-traffic',
  enforce: 'pre',
  setup() {
    applyInternalTraffic(window, useGtag().gtag)
  },
})
