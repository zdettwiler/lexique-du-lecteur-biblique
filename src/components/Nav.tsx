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
  return (
    <nav className="flex flex-1 w-full px-8">
      <div className="justify-start flex items-center px-3">
        <Link
          href="/"
          aria-label="Lexique du lecteur biblique, accueil"
          className="block shrink-0"
        >
          <Image
            className="size-8 sm:size-10 dark:invert"
            src="/assets/logo-llb.svg"
            alt=""
            width={32}
            height={32}
            priority
          />
        </Link>
      </div>
      <div className="flex-1">
        <LexiconForm
          book={book}
          chapters={chapters}
          occurrences={occurrences}
        />
      </div>
      <div className="justify-end flex items-center px-3">
        <DarkModeSwitch />
      </div>
    </nav>
  )
}
