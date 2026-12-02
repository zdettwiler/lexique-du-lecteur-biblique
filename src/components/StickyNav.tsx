'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

interface Props {
  meta: React.ReactNode
  children: React.ReactNode
}

export default function StickNav({ meta, children }: Props) {
  const fullRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLDivElement>(null)
  const [fullH, setFullH] = useState<number>()
  const [metaH, setMetaH] = useState(0)
  const [collapsed, setCollapsed] = useState(false)

  // measure natural heights so the height transition has real px to animate to
  useLayoutEffect(() => {
    const measure = () => {
      const bar = fullRef.current?.offsetHeight ?? 0
      const m = metaRef.current?.offsetHeight ?? 0
      setMetaH(m)
      setFullH(bar + m)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (fullRef.current) ro.observe(fullRef.current)
    if (metaRef.current) ro.observe(metaRef.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('[data-scroll-root]')
    if (!scroller) return

    const clampY = () => {
      const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
      return Math.min(max, Math.max(0, scroller.scrollTop))
    }

    let last = clampY()
    let acc = 0
    let lockedUntil = 0

    const onScroll = () => {
      const y = clampY()
      const dy = y - last
      last = y

      // rubber band, or no real movement
      if (dy === 0) return

      // always open at the very top, even mid-bounce
      if (y <= 2) {
        acc = 0
        setCollapsed(false)
        return
      }

      // our own height change just nudged scrollTop — not a user gesture
      if (performance.now() < lockedUntil) return

      if (Math.sign(dy) !== Math.sign(acc)) acc = 0
      acc += dy

      if (acc > 10) {
        acc = 0
        lockedUntil = performance.now() + 400 // ≥ transition duration
        setCollapsed(true)
      } else if (acc < -10) {
        acc = 0
        lockedUntil = performance.now() + 400
        setCollapsed(false)
      }
    }

    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      inert={collapsed ? true : undefined}
      className="relative flex-none overflow-hidden bg-background transition-[height] duration-300 ease-out will-change-[height]"
      style={{ height: collapsed ? metaH : fullH }}
    >
      {/* full nav — gets clipped from the bottom as the header shrinks */}
      <div ref={fullRef} className="px-3 pt-2 pb-1">
        {children}
      </div>

      {/* one-liner — glued to the bottom edge, so it survives the clip */}
      <div
        ref={metaRef}
        className="absolute inset-x-0 bottom-0 bg-background px-3 py-2"
      >
        {meta}
      </div>
    </header>
  )
}
