import { describe, it, expect, vi, afterEach } from 'vitest'
import { timeoutSignal } from '../../server/utils/timeoutSignal'

describe('timeoutSignal', () => {
  afterEach(() => { vi.useRealTimers() })

  it('aborts with a TimeoutError after the given time', () => {
    vi.useFakeTimers()
    const { signal } = timeoutSignal(1000)
    vi.advanceTimersByTime(999)
    expect(signal.aborted).toBe(false)
    vi.advanceTimersByTime(1)
    expect(signal.aborted).toBe(true)
    expect((signal.reason as DOMException).name).toBe('TimeoutError')
  })

  it('never aborts once cleared', () => {
    vi.useFakeTimers()
    const { signal, clear } = timeoutSignal(1000)
    clear()
    vi.advanceTimersByTime(5000)
    expect(signal.aborted).toBe(false)
  })

  it('keeps the process alive while pending, unlike AbortSignal.timeout', () => {
    const { clear } = timeoutSignal(60_000)
    // A ref'd Node timer is an active handle the event loop waits on.
    const handles = (process as unknown as { getActiveResourcesInfo: () => string[] }).getActiveResourcesInfo()
    expect(handles).toContain('Timeout')
    clear()
  })

  describe('within', () => {
    it('settles with the work when it finishes in time', async () => {
      const { within, clear } = timeoutSignal(1000)
      await expect(within(Promise.resolve('done'))).resolves.toBe('done')
      await expect(within(Promise.reject(new Error('network')))).rejects.toThrow('network')
      clear()
    })

    it('rejects on timeout even when the work ignores the abort', async () => {
      // Node 22's fetch can leave an aborted response.json() pending forever.
      vi.useFakeTimers()
      const { within } = timeoutSignal(1000)
      const result = within(new Promise(() => {}))
      vi.advanceTimersByTime(1000)
      await expect(result).rejects.toMatchObject({ name: 'TimeoutError' })
    })

    it('rejects straight away once the signal has already aborted', async () => {
      vi.useFakeTimers()
      const { within } = timeoutSignal(10)
      vi.advanceTimersByTime(10)
      await expect(within(new Promise(() => {}))).rejects.toMatchObject({ name: 'TimeoutError' })
    })
  })
})
