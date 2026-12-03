'use client'
import { useEffect } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { books, bookOptions, bookSectionsOptions } from '@/utils/booksMetadata'
import type { BookName } from '@/types'
import createZodEnum from '@/utils/createZodEnum'
import { useRouter } from 'next/navigation'
import { BookOpen } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel
} from '@/components/ui/select'

const occurenceOptions = [
  { label: 'Étudiant raté (<1000×)', value: '1000' },
  { label: 'Pegon/Burnet', value: 'pegonburnet' },
  { label: 'Débutant (<70×)', value: '70' },
  { label: 'Intermédiaire (<50×)', value: '50' },
  { label: 'Connaisseur (<30×)', value: '30' },
  { label: 'Expert (<10×)', value: '10' }
]
const occurenceValues = occurenceOptions.map((o) => o.value) as [
  string,
  ...string[]
]

const formSchema = z.object({
  book: createZodEnum(books).default('Genèse'),
  chapters: z.string().default('1'), //.regex(/^[0-9,-]?$/, "Seuls les chiffres, virgules et tirets sont autorisés"),
  occurrences: z.enum(occurenceValues).default('70')
})
// .transform(form => {
//   const maxChapters = bookChapters[form.book]

//   return {
//     ...form,
//     chapter: Math.min(form.chapter, maxChapters),
//   }
// })

export default function LexiconForm({
  book,
  chapters,
  occurrences
}: {
  book: BookName | undefined
  chapters: string | undefined
  occurrences: string | undefined
}) {
  const router = useRouter()
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      book: book || 'Genèse',
      chapters: chapters || '1',
      occurrences: occurrences || '70'
    }
  })
  const { reset } = form

  useEffect(() => {
    // get form values from last session
    const storedForm = localStorage.getItem('lexicon-form')
    if (!storedForm || (book && chapters && occurrences)) {
      localStorage.setItem(
        'lexicon-form',
        JSON.stringify({ book, chapters, occurrences })
      )
      return
    }

    try {
      const parsedStoredForm = JSON.parse(storedForm)
      reset({
        book: parsedStoredForm.book,
        chapters:
          parsedStoredForm.chapter && parsedStoredForm.chapter !== '*'
            ? String(parsedStoredForm.chapter)
            : '',
        occurrences: parsedStoredForm.occurrences
      })
    } catch (e) {
      console.error('Failed to parse form data from localStorage', e)
    }
  }, [reset, book, chapters, occurrences])

  function onSubmit(values: z.infer<typeof formSchema>) {
    // TODO validate form here?
    localStorage.setItem('lexicon-form', JSON.stringify(values))
    router.push(
      `/${values.book}/${values.chapters === '' ? '*' : values.chapters}/${values.occurrences}`
    )
  }

  return (
    <div className="min-w-0 flex-1 font-sans">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          // className="box-border flex w-full min-w-0 flex-row flex-nowrap items-end gap-1 sm:gap-2"
          className="box-border space-y-1 sm:space-y-0 sm:space-x-1 w-full flex flex-wrap flex-col sm:flex-row sm:flex-nowrap sm:items-start"
        >
          <div className="space-x-1 flex flew-row">
            {/* Livre */}
            <FormField
              control={form.control}
              name="book"
              render={({ field }) => (
                <FormItem className="w-3/4 sm:w-48">
                  {/* <FormLabel className="whitespace-nowrap text-xs sm:text-sm">
                  Livre
                </FormLabel> */}
                  <Select
                    key={field.value}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Livre">
                          {bookOptions.find(
                            (book) => book.value === field.value
                          )?.label ?? ''}
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {bookSectionsOptions.map((section, id) => (
                        <SelectGroup key={id}>
                          <SelectLabel>{section.section}</SelectLabel>
                          {section.options.map((option, id) => (
                            <SelectItem value={option.value} key={id}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Chapitres */}
            <FormField
              control={form.control}
              name="chapters"
              render={({ field }) => (
                <FormItem className="w-1/4 sm:w-28">
                  {/* <FormLabel className="whitespace-nowrap text-xs sm:text-sm">
                  Chapitres
                </FormLabel> */}
                  <FormControl>
                    <Input
                      placeholder="tous"
                      {...field}
                      value={field.value === '*' ? '' : field.value}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flew-row space-x-1">
            {/* Occurences */}
            <FormField
              control={form.control}
              name="occurrences"
              render={({ field }) => (
                <FormItem className="flex-1">
                  {/* <FormLabel className="whitespace-nowrap text-xs sm:text-sm">
                  Nb. d&apos;occurrences
                </FormLabel> */}
                  <Select
                    key={field.value}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Nb d'occurrences">
                          <>
                            <span className="sm:hidden">
                              {field.value === 'pegonburnet'
                                ? 'Pegon/Burnet'
                                : field.value === '1000'
                                  ? '<1000×'
                                  : `<${field.value}×`}
                            </span>
                            <span className="hidden sm:inline">
                              {occurenceOptions.find(
                                (occ) => occ.value === field.value
                              )?.label ?? ''}
                            </span>
                          </>
                        </SelectValue>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {occurenceOptions.map((occ, id) => (
                        <SelectItem value={occ.value} key={id}>
                          {occ.label}{' '}
                          {occ.value === 'pegonburnet' && (
                            <span className="ml-1 inline-flex items-center rounded-md bg-yellow-100 text-yellow-800 dark:bg-yellow-50/20 dark:text-yellow-300 px-1 text-xs font-medium border border-yellow-300">
                              Nouveau
                            </span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Générer le lexique"
              title="Générer le lexique"
              className="!h-9 !w-9 !min-w-9 !max-w-9 !shrink-0 !p-0 font-sans font-medium md:!w-auto md:!max-w-none md:!px-3"
            >
              <BookOpen className="size-4 md:hidden" aria-hidden="true" />
              <span className="hidden md:inline">Générer le lexique</span>
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
