import { describe, it, expect, beforeEach } from 'vitest'

describe('useStackblitzTracking', () => {
  beforeEach(() => {
    window.dataLayer = []
  })

  // Delivery cannot be asserted here (nuxt-gtag's no-op mock is in place
  // outside production; see useSponsorTracking.spec.ts), so the guard is that
  // the queue stays untouched, which is only true when dispatch goes through
  // nuxt-gtag. The payload is asserted in utils/stackblitzEvents.spec.ts.
  it('track never writes to dataLayer directly', async () => {
    const { useStackblitzTracking } = await import('~/composables/useStackblitzTracking')
    const { track } = useStackblitzTracking()
    track('run', 'https://stackblitz.com/github/Decipher/demo-druxt-canvas')
    expect(window.dataLayer).toHaveLength(0)
  })

  it('track is a no-op rather than a crash when GA4 is inactive', async () => {
    // @ts-expect-error: intentionally delete to simulate dev without gtag
    delete window.dataLayer
    const { useStackblitzTracking } = await import('~/composables/useStackblitzTracking')
    const { track } = useStackblitzTracking()
    expect(() => track('open', 'https://stackblitz.com/github/Decipher/demo-druxt-canvas', 'placeholder')).not.toThrow()
  })
})
