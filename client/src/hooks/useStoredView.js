import { useState } from 'react'

const KEY = 'hasthi-view'

// The shop's Grid/List choice, remembered in this browser
export default function useStoredView() {
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(KEY) === 'list' ? 'list' : 'grid'
    } catch {
      return 'grid'
    }
  })
  function change(next) {
    setView(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // Storage blocked (private mode): the choice lasts until the page reloads
    }
  }
  return [view, change]
}
