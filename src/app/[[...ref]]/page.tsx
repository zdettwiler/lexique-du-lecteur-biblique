import Title from '@/components/Title'
import PDFLexicon from '@/components/PDFLexicon'
import Lexicon from '@/components/Lexicon'
import ReferenceNavButtons from '@/components/ReferenceNavButtons'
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
      <header className="sticky top-0 z-21 w-full bg-background">
        <Nav book={book} chapter={Number(chapters)} occurrences={occurrences} />
      </header>

      <main className="mx-3 mt-3 max-w-[600px]">
        <div className="sticky top-[84px] z-20 max-w-[600px] -mb-3 bg-background flex flex-col pointer-events-none">
          <div className="min-h-4 p-3 rounded-t-2xl bg-white dark:bg-neutral-900 border-x border-t border-neutral-300 dark:border-neutral-800">
            <p className="text-xs text-neutral-600">
              {book} {chapters} {occurrences}{' '}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 border-x border-b border-neutral-300 dark:border-neutral-800 overflow-clip rounded-b-2xl">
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
        </div>
        <ReferenceNavButtons
          book={book}
          chapter={Number(chapters)}
          occurrences={occurrences}
        />
      </main>

      {/* <div className="sticky bottom-0 z-20 shadow-t-md mx-3 bg-background flex flex-col pointer-events-none">
        <div className="h-4 mb-3 rounded-b-2xl bg-white dark:bg-neutral-900 border-x border-b border-neutral-300 dark:border-neutral-800" />
      </div> */}
    </>
  )
}
