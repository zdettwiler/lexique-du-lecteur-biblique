'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import DarkModeSwitch from '@/components/DarkModeSwitch'
import type { BookName } from '@/types'
import LexiconForm from '@/components/LexiconForm'

type Props = {
  book: BookName
  chapters: string
  occurrences: string
}

export default function Nav({ book, chapters, occurrences }: Props) {
  const [collapsed, setCollapsed] = useState(false)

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
      if (dy === 0) return

      if (y <= 2) {
        acc = 0
        setCollapsed(false)
        return
      }
      if (performance.now() < lockedUntil) return

      if (Math.sign(dy) !== Math.sign(acc)) acc = 0
      acc += dy

      if (acc > 10) {
        acc = 0
        lockedUntil = performance.now() + 400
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
      data-collapsed={collapsed || undefined}
      className="
        flex flex-none items-stretch overflow-hidden bg-background px-6 gap-5
        transition-[height] duration-300 ease-out
        [--nav-compact:40px] [--nav-expanded:88px]
        h-[var(--nav-expanded)] data-[collapsed]:h-[var(--nav-compact)]
      "
    >
      <div className="flex shrink-0 items-center justify-center ">
        <Link
          href="/"
          aria-label="Lexique du lecteur biblique"
          className="block w-full"
        >
          <Image
            src="/assets/logo-llb.svg"
            alt=""
            width={48}
            height={48}
            priority
            className={
              'block dark:invert transition-[width,height] duration-300 ease-out ' +
              (collapsed ? 'size-4' : 'size-10')
            }
          />
        </Link>
      </div>

      <div className="grid min-w-0 flex-1 content-start self-start">
        <div
          inert={collapsed || undefined}
          aria-hidden={collapsed || undefined}
          className={[
            'col-start-1 row-start-1 flex h-[var(--nav-expanded)] items-center gap-3',
            'transition-[opacity,transform] ease-out',
            collapsed
              ? 'pointer-events-none -translate-y-8 opacity-0 duration-150'
              : 'translate-y-0 opacity-100 duration-200 delay-100'
          ].join(' ')}
        >
          <div className="min-w-0 flex-1">
            <LexiconForm
              book={book}
              chapters={chapters}
              occurrences={occurrences}
            />
          </div>
          <div className="flex shrink-0 items-center justify-end px-1">
            <DarkModeSwitch />
          </div>
        </div>

        {/* Compact — exactly the collapsed height, so it reads centred */}
        <div
          inert={!collapsed || undefined}
          aria-hidden={!collapsed || undefined}
          className={[
            'col-start-1 row-start-1 flex h-[var(--nav-compact)] items-center self-start',
            'transition-[opacity,transform] ease-out',
            collapsed
              ? 'translate-y-0 opacity-100 duration-200 delay-100'
              : 'pointer-events-none translate-y-8 opacity-0 duration-150'
          ].join(' ')}
        >
          <p className="min-w-0 truncate text-sm tabular-nums text-neutral-600">
            {`${book} ${chapters} (${occurrences}×)`}
          </p>
        </div>
      </div>
    </header>
  )
}
