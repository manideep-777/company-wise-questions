'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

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

function getPaginationItems(currentPage: number, totalPages: number) {
  const items: Array<number | 'ellipsis'> = []
  const addPage = (page: number) => {
    if (!items.includes(page)) {
      items.push(page)
    }
  }

  const addRange = (start: number, end: number) => {
    for (let page = start; page <= end; page += 1) {
      addPage(page)
    }
  }

  addRange(1, Math.min(5, totalPages))

  const middleStart = Math.max(1, currentPage - 1)
  const middleEnd = Math.min(totalPages, currentPage + 1)
  addRange(middleStart, middleEnd)

  if (totalPages > 5) {
    addRange(Math.max(totalPages - 1, 6), totalPages)
  }

  const sortedPages = items
    .filter((item): item is number => typeof item === 'number')
    .sort((left, right) => left - right)

  const withEllipses: Array<number | 'ellipsis'> = []
  sortedPages.forEach((page) => {
    const lastItem = withEllipses[withEllipses.length - 1]
    if (typeof lastItem === 'number' && page - lastItem > 1) {
      withEllipses.push('ellipsis')
    }
    withEllipses.push(page)
  })

  return withEllipses
}

export function QuestionsPagination({
  currentPage,
  totalPages,
  totalCount,
  company,
  difficulty,
  title,
  topics,
}: {
  currentPage: number
  totalPages: number
  totalCount: number
  company: string
  difficulty: string
  title: string
  topics: string
}) {
  const router = useRouter()
  const [pageInput, setPageInput] = useState(String(currentPage))

  const paginationItems = useMemo(
    () => getPaginationItems(currentPage, totalPages),
    [currentPage, totalPages]
  )

  const goToPage = (nextPage: number) => {
    const page = Math.min(Math.max(nextPage, 1), totalPages)
    router.push(
      buildQueryString({
        company,
        difficulty,
        title,
        topics,
        page,
      }),
      { scroll: false }
    )
  }

  return (
    <section className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-white/5 px-4 py-4 sm:px-6">
      <p className="text-sm text-slate-300 justify-center flex">
        Page {currentPage} of {totalPages} · {totalCount} total questions
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage <= 1}
          onClick={() => goToPage(currentPage - 1)}
          className="inline-flex min-w-10 items-center justify-center rounded-2xl border border-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/8 disabled:pointer-events-none disabled:text-slate-500"
        >
          ←
        </button>

        {paginationItems.map((item, index) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              className="inline-flex min-w-10 items-center justify-center rounded-2xl border border-white/10 px-3 py-2 text-sm text-slate-500"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === currentPage ? 'page' : undefined}
              onClick={() => goToPage(item)}
              className={`inline-flex min-w-10 items-center justify-center rounded-2xl border px-3 py-2 text-sm font-semibold transition ${
                item === currentPage
                  ? 'border-cyan-400/60 bg-cyan-400 text-slate-950'
                  : 'border-white/10 text-white hover:bg-white/8'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage >= totalPages}
          onClick={() => goToPage(currentPage + 1)}
          className="inline-flex min-w-10 items-center justify-center rounded-2xl border border-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/8 disabled:pointer-events-none disabled:text-slate-500"
        >
          →
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
        <label className="flex items-center gap-3 text-sm text-slate-300">
          Go to page
          <input
            type="number"
            min={1}
            max={totalPages}
            value={pageInput}
            onChange={(event) => setPageInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                const nextPage = Number.parseInt(pageInput, 10)
                if (!Number.isNaN(nextPage)) {
                  goToPage(nextPage)
                }
              }
            }}
            className="w-24 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-2 text-sm text-white outline-none transition focus:border-cyan-400/60"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            const nextPage = Number.parseInt(pageInput, 10)
            if (!Number.isNaN(nextPage)) {
              goToPage(nextPage)
            }
          }}
          className="rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/8"
        >
          Jump
        </button>
      </div>
    </section>
  )
}
