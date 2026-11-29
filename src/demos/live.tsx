// When a demo may play: with script, motion allowed and the page's "Pause animations" off (html.paused, set by the nav
// toggle and Base.astro's head script). Once its stage has mounted it marks the frame data-live, which hides the real
// shot under it; otherwise, or if the stage fails, the shot stays (D16, D17).
import { useEffect, useRef, useState, type ReactNode } from 'react'

const playable = () => !document.documentElement.classList.contains('paused') && !matchMedia('(prefers-reduced-motion: reduce)').matches

export function Live({ children }: { children: ReactNode }) {
  // false on the server and on the first client render, so hydration matches and nothing plays before it may.
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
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
  // Runs after the stage's own effects, so the shot hides only once the stage is really there.
  useEffect(() => {
    ref.current?.closest('.demo-box')?.toggleAttribute('data-live', on)
  }, [on])
  return <div ref={ref} style={{ position: 'absolute', inset: 0 }}>{on && children}</div>
}
