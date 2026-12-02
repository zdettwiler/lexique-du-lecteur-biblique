import { PrismaClient } from '@prisma/client'
import type { LLB, Bible, PegonBurnet } from '@prisma/client'

import fs from 'fs'
import path from 'path'
import cliProgress from 'cli-progress'
import { createObjectCsvStringifier } from 'csv-writer'

const prisma = new PrismaClient()
const BATCH_SIZE = 5000
const DATA_PATH = path.join(__dirname, '../data')

const multiBar = new cliProgress.MultiBar(
  {
    clearOnComplete: false,
    hideCursor: true,
    format:
      '  - {table} |{bar}| {percentage}% | ETA: {eta}s | ({value}/{total} rows)'
  },
  cliProgress.Presets.rect
)

type ExportTask<T> = {
  table: string
  path: string
  getTotal: () => Promise<number>
  getBatch: (offset: number, size: number) => Promise<T[]>
  getHeaders: () => { id: string; title: string }[]
  parseRow: (row: T) => Record<string, string | number | null>
}

async function exportTable<T>(exportTask: ExportTask<T>) {
  const output = fs.createWriteStream(
    path.join(DATA_PATH, exportTask.path),
    'utf-8'
  )
  const csvWriter = createObjectCsvStringifier({
    header: exportTask.getHeaders()
  })

  const total = await exportTask.getTotal()
  const bar = multiBar.create(total, 0, { table: exportTask.table })

  output.write(csvWriter.getHeaderString())

  let offset = 0
  while (true) {
    const rows = await exportTask.getBatch(offset, BATCH_SIZE)

    if (rows.length === 0) break

    output.write(
      csvWriter.stringifyRecords(rows.map((row) => exportTask.parseRow(row)))
    )
    offset += rows.length
    bar.increment(rows.length)
  }

  output.end()
  bar.update(total) // Force completion
}

async function buildBibleFreqMap(): Promise<Map<string, number>> {
  const grouped = await prisma.bible.groupBy({
    by: ['strong'],
    _count: { _all: true }
  })

  const freqByStrong = new Map<string, number>()
  for (const group of grouped) {
    const strong = group.strong?.trim()
    if (!strong) continue
    freqByStrong.set(strong, group._count._all)
  }

  return freqByStrong
}

async function main() {
  const bibleFreq = await buildBibleFreqMap()

  const exportLLB: ExportTask<LLB> = {
    table: 'LLB'.padEnd(10, ' '),
    path: 'llb.csv',
    getTotal: () => prisma.lLB.count(),
    getBatch: (skip, take) =>
      prisma.lLB.findMany({ skip, take, orderBy: { strong: 'asc' } }),
    getHeaders: () => [
      { id: 'strong', title: 'strong' },
      { id: 'lemma', title: 'lemma' },
      { id: 'inflectionEndings', title: 'inflectionEndings' },
      { id: 'pos', title: 'pos' },
      { id: 'gloss', title: 'gloss' },
      { id: 'freq', title: 'freq' },
      { id: 'updatedAt', title: 'updatedAt' }
    ],
    parseRow: (row) => ({
      ...row,
      freq: bibleFreq.get(row.strong?.trim() ?? '') ?? 0,
      updatedAt: row.updatedAt?.toISOString() ?? ''
    })
  }

  const exportBible: ExportTask<Bible> = {
    table: 'Bible'.padEnd(10, ' '),
    path: 'bible.csv',
    getTotal: () => prisma.bible.count(),
    getBatch: (skip, take) =>
      prisma.bible.findMany({ skip, take, orderBy: { id: 'asc' } }),
    getHeaders: () => [
      { id: 'id', title: 'id' },
      { id: 'book', title: 'book' },
      { id: 'chapter', title: 'chapter' },
      { id: 'verse', title: 'verse' },
      { id: 'word', title: 'word' },
      { id: 'lemma', title: 'lemma' },
      { id: 'strong', title: 'strong' }
    ],
    parseRow: (row) => ({
      ...row
    })
  }

  const exportPegonBurnet: ExportTask<PegonBurnet> = {
    table: 'PegonBurnet'.padEnd(10, ' '),
    path: 'pegonburnet.csv',
    getTotal: () => prisma.pegonBurnet.count(),
    getBatch: (skip, take) =>
      prisma.pegonBurnet.findMany({ skip, take, orderBy: { strong: 'asc' } }),
    getHeaders: () => [
      { id: 'strong', title: 'strong' },
      { id: 'chapter', title: 'chapter' }
    ],
    parseRow: (row) => row
  }

  console.log('📦 Exporting')
  await Promise.all([
    exportTable<LLB>(exportLLB),
    exportTable<Bible>(exportBible),
    exportTable<PegonBurnet>(exportPegonBurnet)
  ])

  multiBar.stop()
  console.log('✅ All tables exported successfully')
}

main()
  .catch((err) => {
    console.error('❌ Export failed:', err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
