import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Every navigation opens its screen at the top (the router keeps the old scroll position otherwise). */
export default function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
