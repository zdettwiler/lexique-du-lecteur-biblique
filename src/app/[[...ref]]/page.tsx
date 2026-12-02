import Title from '@/components/Title'
import PDFLexicon from '@/components/PDFLexicon'
import Lexicon from '@/components/Lexicon'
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
import Footer from '@/components/Footer'

interface HomePageProps {
  params: Promise<{
    ref?: [BookName | undefined, string | undefined, string | undefined]
  }>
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

  console.log(book, chapters, occurrences)
  const isChapterRange =
    chapters === '' ||
    chapters === '*' ||
    chapters?.includes(',') ||
    chapters?.includes('-')

  return (
    <div className="fixed inset-0 flex h-dvh flex-col overflow-hidden overscroll-none bg-background">
      <Nav book={book} chapters={Number(chapters)} occurrences={occurrences} />

      <main className="min-h-0 flex-1 p-2 pt-0">
        <Card className="flex h-full flex-col overflow-hidden rounded-2xl">
          <CardContent
            data-scroll-root
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {/* <Title /> */}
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

      <Footer
        book={book}
        chapter={Number(chapters)}
        occurrences={occurrences}
      />
    </div>
  )
}
