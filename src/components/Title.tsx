import StrongTag from '@/components/StrongTag'
import { Progress } from '@/components/ui/progress'
import { db } from '@/lib/db'
import { LLB } from '@prisma/client'
import moment from 'moment'
import 'moment/locale/fr'
moment.locale('fr')

export default async function Title() {
  const updatedWords = await db.lLB.findMany({
    orderBy: {
      updatedAt: 'desc'
    },
    take: 5
  })

  const updatedWordsCount = await db.lLB.count({
    select: {
      _all: true, // Count all records
      updatedAt: true // Count all non-null field values
    }
  })

  const groupedByDay: Record<string, LLB[]> = updatedWords.reduce(
    (acc: Record<string, LLB[]>, word) => {
      const day = moment(word.updatedAt).format('YYYY-MM-DD')
      if (!acc[day]) acc[day] = []
      acc[day].push(word)
      return acc
    },
    {}
  )

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="mb-3 font-serif text-4xl uppercase tracking-widest sm:text-6xl">
        Lexique du lecteur biblique
      </h1>
      <p className="max-w-2xl font-serif text-lg italic sm:text-xl">
        Lexique verset par verset pour le lecteur de la Bible dans ses langues
        originales.
      </p>

      <div className="mt-5 mb-10 max-w-[600px] m-auto">
        <Progress
          value={(100 * updatedWordsCount.updatedAt) / updatedWordsCount._all}
          className="w-full"
        />
        <p className="font-medium text-gray-500 text-sm mt-1">
          {(
            (100 * updatedWordsCount.updatedAt) /
            updatedWordsCount._all
          ).toFixed(1)}
          % des mots vérifiés
        </p>

        <div className="text-left">
          {Object.entries(groupedByDay).map(([date, words]) => (
            <div key={date}>
              <h3 className="font-serif text-lg text-center italic mt-5 mb-3">
                {moment(date).format('ddd D MMMM YYYY')}
              </h3>
              <ul>
                {words.map((word) => (
                  <li key={word.strong} className="flex flex-row">
                    <div
                      className={`shrink-0 font-serif font-semibold min-w-[120px] ${word.strong[0] === 'H' ? 'text-2xl' : 'text-xl'} `}
                    >
                      {word.lemma}
                    </div>
                    <div className="font-serif text-xl grow ml-3">
                      {word.gloss} <StrongTag strong={word.strong} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
