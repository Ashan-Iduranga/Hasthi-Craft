import { useEffect, useState } from 'react'

// Which part of the home page is on screen: the last of the given sections whose
// top has passed 40% of the screen height. null above the first one (the banner)
// and when `enabled` is false (other pages).
export default function useActiveSection(ids, enabled) {
  const [active, setActive] = useState(null)
  const key = ids.join('|')

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    function measure() {
      frame = 0
      const line = window.innerHeight * 0.4
      let current = null
      for (const id of key.split('|')) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    // Sections appear after their data loads, so measure again when the page grows
    const observer = new ResizeObserver(onScroll)
    observer.observe(document.body)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      observer.disconnect()
    }
  }, [key, enabled])

  return enabled ? active : null
}
