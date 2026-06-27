'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type FilterOption = {
  value: string
  label: string
}

function SelectFilter({
  name,
  value,
  options,
  placeholder,
  onChange,
}: {
  name: string
  value: string
  options: FilterOption[]
  placeholder: string
  onChange: (nextValue: string) => void
}) {
  return (
    <select
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-400/60"
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-slate-950 text-white">
          {option.label}
        </option>
      ))}
    </select>
  )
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

export function QuestionsFilterBar({
  company,
  difficulty,
  title,
  topics,
  companyOptions,
  difficultyOptions,
  topicOptions,
}: {
  company: string
  difficulty: string
  title: string
  topics: string
  companyOptions: FilterOption[]
  difficultyOptions: FilterOption[]
  topicOptions: FilterOption[]
}) {
  const router = useRouter()
  const [titleValue, setTitleValue] = useState(title)
  const [companyValue, setCompanyValue] = useState(company)
  const [difficultyValue, setDifficultyValue] = useState(difficulty)
  const [topicsValue, setTopicsValue] = useState(topics)

  useEffect(() => setTitleValue(title), [title])
  useEffect(() => setCompanyValue(company), [company])
  useEffect(() => setDifficultyValue(difficulty), [difficulty])
  useEffect(() => setTopicsValue(topics), [topics])

  function applyFilters(next: {
    company?: string
    difficulty?: string
    title?: string
    topics?: string
    page?: number
  }) {
    const query = buildQueryString({
      company: next.company ?? companyValue,
      difficulty: next.difficulty ?? difficultyValue,
      title: next.title ?? titleValue,
      topics: next.topics ?? topicsValue,
      page: next.page ?? 1,
    })

    router.replace(query || '/', { scroll: false })
  }

  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SelectFilter
        name="company"
        value={companyValue}
        options={companyOptions}
        placeholder="Select company"
        onChange={(nextValue) => {
          setCompanyValue(nextValue)
          applyFilters({ company: nextValue })
        }}
      />
      <SelectFilter
        name="difficulty"
        value={difficultyValue}
        options={difficultyOptions}
        placeholder="Select difficulty"
        onChange={(nextValue) => {
          setDifficultyValue(nextValue)
          applyFilters({ difficulty: nextValue })
        }}
      />
      <input
        name="title"
        value={titleValue}
        placeholder="Filter title"
        onChange={(event) => {
          const nextValue = event.target.value
          setTitleValue(nextValue)
          applyFilters({ title: nextValue })
        }}
        className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-cyan-400/60"
      />
      <SelectFilter
        name="topics"
        value={topicsValue}
        options={topicOptions}
        placeholder="Select topic"
        onChange={(nextValue) => {
          setTopicsValue(nextValue)
          applyFilters({ topics: nextValue })
        }}
      />
      <input type="hidden" name="page" value="1" />
      <div className="sm:col-span-2 xl:col-span-4 flex gap-3">
        <a
          href="/"
          className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/8"
        >
          Reset
        </a>
      </div>
    </div>
  )
}
