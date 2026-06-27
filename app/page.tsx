import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import { QuestionsFilterBar } from './questions-filter-bar'
import { QuestionsPagination } from './questions-pagination'

type QuestionRow = {
  id: number
  company: string | null
  difficulty: string | null
  title: string | null
  link: string | null
  topics: string | null
}

type FilterOption = {
  value: string
  label: string
}

const PAGE_SIZE = 50
const OPTION_BATCH_SIZE = 1000

function getSearchValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? ''
  }

  return value ?? ''
}

function buildQueryString(params: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value))
    }
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

function buildOptions(values: Array<string | null | undefined>) {
  const unique = new Set<string>()

  values.forEach((value) => {
    const trimmed = value?.trim()
    if (trimmed) {
      unique.add(trimmed)
    }
  })

  return Array.from(unique)
    .sort((left, right) => left.localeCompare(right))
    .map((value) => ({ value, label: value }))
}

function buildTopicOptions(values: Array<string | null | undefined>) {
  const unique = new Set<string>()

  values.forEach((value) => {
    value
      ?.split(',')
      .map((topic) => topic.trim())
      .filter(Boolean)
      .forEach((topic) => unique.add(topic))
  })

  return Array.from(unique)
    .sort((left, right) => left.localeCompare(right))
    .map((value) => ({ value, label: value }))
}

async function fetchAllFilterRows(supabase: Awaited<ReturnType<typeof createClient>>) {
  const rows: Array<Pick<QuestionRow, 'company' | 'difficulty' | 'topics'>> = []
  let from = 0

  while (true) {
    const { data, error } = await supabase
      .from('company_questions')
      .select('company, difficulty, topics')
      .range(from, from + OPTION_BATCH_SIZE - 1)

    if (error) {
      throw error
    }

    const batch = (data ?? []) as Array<Pick<QuestionRow, 'company' | 'difficulty' | 'topics'>>
    rows.push(...batch)

    if (batch.length < OPTION_BATCH_SIZE) {
      break
    }

    from += OPTION_BATCH_SIZE
  }

  return rows
}

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = searchParams ? await searchParams : {}
  const company = getSearchValue(params.company).trim()
  const difficulty = getSearchValue(params.difficulty).trim()
  const title = getSearchValue(params.title).trim()
  const topics = getSearchValue(params.topics).trim()
  const page = Math.max(1, Number.parseInt(getSearchValue(params.page) || '1', 10) || 1)

  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  const filterData = await fetchAllFilterRows(supabase)

  const companyOptions = buildOptions(filterData.map((row) => row.company))
  const difficultyOptions = buildOptions(filterData.map((row) => row.difficulty))
  const topicOptions = buildTopicOptions(filterData.map((row) => row.topics))

  let query = supabase
    .from('company_questions')
    .select('id, company, difficulty, title, link, topics', { count: 'exact' })
    .order('company', { ascending: true })
    .order('difficulty', { ascending: true })
    .order('title', { ascending: true })

  if (company) {
    query = query.ilike('company', `%${company}%`)
  }

  if (difficulty) {
    query = query.ilike('difficulty', `%${difficulty}%`)
  }

  if (title) {
    query = query.ilike('title', `%${title}%`)
  }

  if (topics) {
    query = query.ilike('topics', `%${topics}%`)
  }

  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const { data, count, error } = await query.range(from, to)

  const rows = (data ?? []) as QuestionRow[]
  const totalCount = count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(19,70,121,0.18),transparent_34%),linear-gradient(180deg,#09111f_0%,#0d1526_45%,#111827_100%)] text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-[28px] border border-white/10 bg-white/8 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300/90">
                Company-wise questions
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Most asked coding questions by company
              </h1>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-300">
              {error ? (
                <span className="text-rose-300">Query error: {error.message}</span>
              ) : (
                <span>
                  Showing {rows.length} of {totalCount} questions
                </span>
              )}
            </div>
          </div>

          <QuestionsFilterBar
            company={company}
            difficulty={difficulty}
            title={title}
            topics={topics}
            companyOptions={companyOptions}
            difficultyOptions={difficultyOptions}
            topicOptions={topicOptions}
          />
        </section>

        <section className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/50 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-300">
                <tr>
                  <th className="px-4 py-4 font-semibold">Company</th>
                  <th className="px-4 py-4 font-semibold">Difficulty</th>
                  <th className="px-4 py-4 font-semibold">Title</th>
                  <th className="px-4 py-4 font-semibold">Link</th>
                  <th className="px-4 py-4 font-semibold">Topics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-slate-400">
                      No questions found for the current filters.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id} className="transition hover:bg-white/5">
                      <td className="px-4 py-4 align-top font-medium text-white">{row.company}</td>
                      <td className="px-4 py-4 align-top text-slate-300">{row.difficulty}</td>
                      <td className="px-4 py-4 align-top text-slate-100">{row.title}</td>
                      <td className="px-4 py-4 align-top">
                        {row.link ? (
                          <a
                            href={row.link}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
                          >
                            Open
                          </a>
                        ) : (
                          <span className="text-slate-500">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-4 align-top text-slate-300">{row.topics}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <QuestionsPagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalCount}
          company={company}
          difficulty={difficulty}
          title={title}
          topics={topics}
        />
      </div>
    </main>
  )
}
