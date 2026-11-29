// When a demo may play: with script, motion allowed and the page's "Pause animations" off (html.paused, set by the nav
// toggle and Base.astro's head script). Otherwise the island renders nothing and the real shot under it shows (D16, D17).
import { useEffect, useState, type ReactNode } from 'react'

const playable = () => !document.documentElement.classList.contains('paused') && !matchMedia('(prefers-reduced-motion: reduce)').matches

export function Live({ children }: { children: ReactNode }) {
  // false on the server and on the first client render, so hydration matches and nothing plays before it may.
  const [on, setOn] = useState(false)
  useEffect(() => {
    const read = () => setOn(playable())
    read()
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', read)
    document.addEventListener('demos:pause', read)
    return () => {
      mq.removeEventListener('change', read)
      document.removeEventListener('demos:pause', read)
    }
  }, [])
  return on ? <>{children}</> : null
}
