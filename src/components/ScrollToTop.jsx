import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Every navigation opens its screen at the top.
 *
 * The router keeps the previous scroll position, and on phones an open keyboard
 * also shifts the visible area. So we close the keyboard (blur the focused
 * field) and reset the scroll — again after the keyboard animation finishes,
 * because the first reset runs while the offset is still in place.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    const el = document.activeElement
    if (el && el !== document.body && typeof el.blur === 'function') el.blur()

    const reset = () => window.scrollTo(0, 0)
    reset()
    const frame = requestAnimationFrame(reset)
    const timers = [100, 300, 600].map((ms) => setTimeout(reset, ms))

    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
    }
  }, [pathname])

  return null
}
