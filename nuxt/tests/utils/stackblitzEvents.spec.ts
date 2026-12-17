// @vitest-environment happy-dom
// Opted out of the shared `nuxt` environment: this is a pure payload builder
// with no Nuxt runtime involved.
import { describe, it, expect, vi } from 'vitest'
import { stackblitzProject, trackStackblitz } from '../../app/utils/stackblitzEvents'

const url = 'https://stackblitz.com/github/Decipher/demo-druxt-canvas?file=nuxt.config.js'

describe('stackblitzProject', () => {
  it('keeps the path and drops the query, so one project is one value', () => {
    expect(stackblitzProject(url)).toBe('/github/Decipher/demo-druxt-canvas')
  })

  it('returns a URL it cannot parse unchanged', () => {
    expect(stackblitzProject('not a url')).toBe('not a url')
  })
})

describe('trackStackblitz', () => {
  it('dispatches stackblitz_run with the project', () => {
    const gtag = vi.fn()
    trackStackblitz(gtag, 'run', url)
    expect(gtag).toHaveBeenCalledTimes(1)
    expect(gtag).toHaveBeenCalledWith('event', 'stackblitz_run', { project: '/github/Decipher/demo-druxt-canvas' })
  })

  it('dispatches stackblitz_open with the link it came from', () => {
    const gtag = vi.fn()
    trackStackblitz(gtag, 'open', url, 'running')
    expect(gtag).toHaveBeenCalledWith('event', 'stackblitz_open', {
      project: '/github/Decipher/demo-druxt-canvas',
      placement: 'running',
    })
  })

  it('goes through gtag rather than writing to dataLayer', () => {
    window.dataLayer = []
    trackStackblitz(vi.fn(), 'run', url)
    expect(window.dataLayer).toHaveLength(0)
  })

  it('is a no-op rather than a crash when GA4 is inactive', () => {
    expect(() => trackStackblitz(undefined, 'open', url, 'placeholder')).not.toThrow()
  })
})
