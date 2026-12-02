import Title from '@/components/Title'
import PDFLexicon from '@/components/PDFLexicon'
import Lexicon from '@/components/Lexicon'
import StickyNav from '@/components/StickyNav'
import ReferenceNavButtons from '@/components/ReferenceNavButtons'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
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
    <div className="fixed inset-0 flex h-dvh flex-col overflow-hidden overscroll-none bg-background">
      <Nav book={book} chapters={Number(chapters)} occurrences={occurrences} />

      <main className="min-h-0 flex-1 p-3 pt-0 max-w-[600px] md:ml-48">
        <Card className="flex h-full flex-col overflow-hidden rounded-2xl">
          <CardContent
            data-scroll-root
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
          >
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
          </CardContent>
          {/* <CardFooter>
    <p>Card Footer</p>
  </CardFooter> */}
        </Card>
      </main>

      <footer className="flex-none px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <ReferenceNavButtons
          book={book}
          chapter={Number(chapters)}
          occurrences={occurrences}
        />
      </footer>

      {/* <div className="sticky bottom-0 z-20 shadow-t-md mx-3 bg-background flex flex-col pointer-events-none">
        <div className="h-4 mb-3 rounded-b-2xl bg-white dark:bg-neutral-900 border-x border-b border-neutral-300 dark:border-neutral-800" />
      </div> */}
    </div>
  )
}
