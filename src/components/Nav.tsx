import NavShell from '@/components/NavShell'
import DarkModeSwitch from '@/components/DarkModeSwitch'
import type { BookName } from '@/types'
import LexiconForm from '@/components/LexiconForm'

type Props = {
  book: BookName
  chapters: string
  occurrences: string
}

export default function Nav({
  book = 'Genèse',
  chapters = '',
  occurrences = '70'
}: Props) {
  return (
    <NavShell
      lexiconForm={
        <LexiconForm
          book={book}
          chapters={chapters}
          occurrences={occurrences}
        />
      }
      darkModeSwitch={<DarkModeSwitch />}
      compact={`${book} ${chapters} (${occurrences === 'pegonburnet' ? 'Pegon/Burnet' : occurrences + '×'})`}
    />
  )
}
