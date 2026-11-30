import Title from '@/components/Title'
import PDFLexicon from '@/components/PDFLexicon'
import Lexicon from '@/components/Lexicon'
import { Suspense } from 'react'
import { LoaderCircle } from 'lucide-react'
import type { BookName } from '@/types'
import Nav from '@/components/Nav'

interface HomePageProps {
  params: Promise<{ ref?: [BookName, string, string] }>
}

export default async function Home({ params }: HomePageProps) {
  const ref = await params

  const [book, chapters, occurrences] =
    Array.isArray(ref.ref) && ref.ref.length === 3
      ? [
          decodeURIComponent(ref.ref[0]) as BookName,
          decodeURIComponent(ref.ref[1]),
          decodeURIComponent(ref.ref[2])
        ]
      : [undefined, undefined, undefined]

  const isChapterRange =
    chapters === '' ||
    chapters === '*' ||
    chapters?.includes(',') ||
    chapters?.includes('-')

  return (
    <>
      <header className="w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <Nav book={book} chapter={Number(chapters)} occurrences={occurrences} />
      </header>
      <main className="sticky top-0 h-dvh overflow-y-auto m-3 mt-0 p-20 bg-neutral-900 border border-neutral-800 rounded-2xl">
        <p>
          {book} {chapters} {occurrences}{' '}
        </p>
        {/* <Title compact={Boolean(book)} /> */}
        <Suspense
          fallback={
            <LoaderCircle className="animate-spin size-10 text-primary text-center mx-auto mt-10" />
          }
        >
          {book && chapters && occurrences && isChapterRange ? (
            // if a range of chapters or whole book is selected, generate and display PDF
            <PDFLexicon
              book={book}
              chapters={chapters}
              occurrences={occurrences}
            />
          ) : (
            // if a single chapter is selected, display lexicon in browser (button available for optional download)
            <Lexicon
              book={book}
              chapter={Number(chapters)}
              occurrences={occurrences}
            />
          )}
        </Suspense>
      </main>
    </>
  )
}
