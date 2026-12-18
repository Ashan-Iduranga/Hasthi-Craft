import { useCallback, useEffect, useState } from 'react'

// Loads data for a page, with loading/error states and a retry function.
//   fetcher: (signal) => Promise    key: string that changes when new data is needed
// If the key changes before the request finishes, the old request is cancelled.
// Pass key = null to skip loading.
export default function useFetch(fetcher, key) {
  const [reloadCount, setReloadCount] = useState(0)
  // The finished request, tagged with the key it was for
  const [result, setResult] = useState(null)
  const requestKey = key === null ? null : `${key}|${reloadCount}`

  useEffect(() => {
    if (requestKey === null) return
    const controller = new AbortController()
    fetcher(controller.signal)
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, data: null, error })
      })
    return () => controller.abort()
    // The fetcher is rebuilt on every render; the key says when it really changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const retry = useCallback(() => setReloadCount((n) => n + 1), [])

  // Still loading while the latest result belongs to an older request
  const isCurrent = requestKey !== null && result?.key === requestKey
  return {
    status: requestKey === null ? 'idle' : !isCurrent ? 'loading' : result.error ? 'error' : 'success',
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    retry,
  }
}
