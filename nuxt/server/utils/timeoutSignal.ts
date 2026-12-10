/**
 * An abort signal that fires after `ms`, backed by a ref'd timer.
 *
 * `AbortSignal.timeout()` runs on an unref'd timer, so it never keeps Node
 * alive. During `nuxi generate`, an outbound fetch that stalls without
 * holding a handle of its own left the prerenderer with an empty event loop:
 * the process exited 0 mid-render and dropped the pages waiting on it (seen
 * on GitHub's runners, not locally). A ref'd timer keeps the process up
 * until the fetch settles or the timeout aborts it. Call `clear` once the
 * response body has been read.
 *
 * The abort alone is not enough on Node 22. When GitHub's headers arrive and
 * the body then stalls, the fetch bundled with Node 22 can leave an aborted
 * `response.json()` pending forever. The timer has fired by then, nothing
 * else holds the event loop, and `nuxi generate` exits 0 with no `dist/_nuxt`.
 * Wrap the whole request, body read included, in `within` so it rejects on
 * timeout whatever the fetch does.
 *
 * @param ms - Milliseconds until the signal aborts with a `TimeoutError`.
 * @returns The signal; `clear` to cancel the timer; and `within`, which
 *   settles like the given promise, or rejects with the signal's
 *   `TimeoutError` as soon as it aborts.
 */
export function timeoutSignal(ms: number): {
  signal: AbortSignal
  clear: () => void
  within: <T>(work: Promise<T>) => Promise<T>
} {
  const controller = new AbortController()
  const { signal } = controller
  const timer = setTimeout(() => controller.abort(new DOMException('The operation timed out.', 'TimeoutError')), ms)

  /**
   * Races `work` against the signal.
   *
   * @param work - The request, including reading its body.
   * @returns A promise that settles like `work`, or rejects with the
   *   signal's reason once it aborts.
   * @throws {DOMException} `TimeoutError` when the signal aborts first.
   */
  function within<T>(work: Promise<T>): Promise<T> {
    if (signal.aborted) return Promise.reject(signal.reason)
    return new Promise<T>((resolve, reject) => {
      const onAbort = () => reject(signal.reason)
      signal.addEventListener('abort', onAbort, { once: true })
      work.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort))
    })
  }

  return { signal, clear: () => clearTimeout(timer), within }
}
