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
      <header className="w-full bg-background">
        <Nav book={book} chapter={Number(chapters)} occurrences={occurrences} />
      </header>

      <div className="sticky top-0 z-20 mx-3 bg-background flex flex-col pointer-events-none">
        <div className="h-4 mt-3 rounded-t-2xl bg-white dark:bg-neutral-900 border-x border-t border-neutral-300 dark:border-neutral-800" />
      </div>

      <main className="mx-3 p-5 bg-white dark:bg-neutral-900 border-x border-neutral-300 dark:border-neutral-800">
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

      <div className="sticky bottom-0 z-20 mx-3 bg-background flex flex-col pointer-events-none">
        <div className="h-4 mb-3 rounded-b-2xl bg-white dark:bg-neutral-900 border-x border-b border-neutral-300 dark:border-neutral-800" />
      </div>
      {/* <div className="sticky bottom-0 z-20 m-3 -mt-8 bg-background flex flex-col pointer-events-none min-h-[calc(100dvh-5rem)]">
        <div className="h-8 flex-none rounded-b-2xl border-x border-b border-neutral-800 bg-neutral-900" />
      </div> */}
    </>
  )
}
