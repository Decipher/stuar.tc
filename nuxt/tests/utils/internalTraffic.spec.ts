// @vitest-environment happy-dom
// Opted out of the shared `nuxt` environment: this is plain browser storage and
// location behaviour with no Nuxt runtime involved.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  INTERNAL_TRAFFIC_KEY,
  resolveInternalTraffic,
  applyInternalTraffic,
} from '../../app/utils/internalTraffic'

/** A window stub with just the surface these helpers touch. */
function makeWindow(search = '', stored: string | null = null) {
  const store = new Map<string, string>()
  if (stored !== null) store.set(INTERNAL_TRAFFIC_KEY, stored)
  return {
    location: { search },
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v) },
      removeItem: (k: string) => { store.delete(k) },
    },
  } as unknown as Window
}

describe('resolveInternalTraffic', () => {
  it('is off by default', () => {
    expect(resolveInternalTraffic(makeWindow())).toBe(false)
  })

  it('stays on across later visits with no query parameter', () => {
    expect(resolveInternalTraffic(makeWindow('', '1'))).toBe(true)
  })

  it('?internal=1 opts in and persists', () => {
    const win = makeWindow('?internal=1')
    expect(resolveInternalTraffic(win)).toBe(true)
    expect(win.localStorage.getItem(INTERNAL_TRAFFIC_KEY)).toBe('1')
  })

  it('?internal=0 opts back out and clears storage', () => {
    const win = makeWindow('?internal=0', '1')
    expect(resolveInternalTraffic(win)).toBe(false)
    expect(win.localStorage.getItem(INTERNAL_TRAFFIC_KEY)).toBeNull()
  })

  it('ignores an unrecognised value rather than toggling on it', () => {
    const win = makeWindow('?internal=yes', '1')
    expect(resolveInternalTraffic(win)).toBe(true)
  })

  it('returns false rather than throwing when storage is unavailable', () => {
    const win = {
      location: { search: '' },
      localStorage: {
        getItem: () => { throw new Error('blocked') },
        setItem: () => { throw new Error('blocked') },
        removeItem: () => { throw new Error('blocked') },
      },
    } as unknown as Window
    expect(() => resolveInternalTraffic(win)).not.toThrow()
    expect(resolveInternalTraffic(win)).toBe(false)
  })
})

describe('applyInternalTraffic', () => {
  let gtag: ReturnType<typeof vi.fn>

  beforeEach(() => { gtag = vi.fn() })

  it('does nothing when not opted in', () => {
    const win = makeWindow()
    expect(applyInternalTraffic(win, gtag)).toBe(false)
    expect(gtag).not.toHaveBeenCalled()
  })

  it('sets traffic_type=internal when opted in', () => {
    const win = makeWindow('', '1')
    expect(applyInternalTraffic(win, gtag)).toBe(true)
    // `set`, not `config`: it has to apply to the first page_view too.
    expect(gtag).toHaveBeenCalledWith('set', { traffic_type: 'internal' })
  })

  it('creates the dataLayer queue when it does not exist yet', () => {
    const win = makeWindow('', '1')
    applyInternalTraffic(win, gtag)
    expect(Array.isArray(win.dataLayer)).toBe(true)
  })

  it('preserves an existing dataLayer queue rather than replacing it', () => {
    const win = makeWindow('', '1')
    const existing = [{ marker: true }] as unknown as Window['dataLayer']
    win.dataLayer = existing
    applyInternalTraffic(win, gtag)
    expect(win.dataLayer).toBe(existing)
  })

  it('is a no-op rather than a crash when GA4 is inactive', () => {
    const win = makeWindow('', '1')
    expect(() => applyInternalTraffic(win, undefined)).not.toThrow()
    expect(applyInternalTraffic(win, undefined)).toBe(true)
  })
})
