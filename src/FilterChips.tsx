import { X } from "lucide-react"
import { getActiveFilters, NO_FILTERS } from "./activeFilters"
import type { TagFilters } from "./searchTags"

interface Props {
  filters: TagFilters
  onChange: (change: Partial<TagFilters>) => void
}

/** The filters that are set, each removed by tapping it. */
export default function FilterChips({ filters, onChange }: Props) {
  const active = getActiveFilters(filters)
  if (active.length === 0) return null

  return (
    <fieldset aria-label="Active filters" className="m-0 p-0 border-0 flex flex-wrap gap-2">
      {active.map(({ key, name }) => (
        <button
          key={key}
          type="button"
          className="h-8 py-0 pl-3 pr-2 flex items-center gap-1 rounded-full text-sm bg-[var(--accent)]/16"
          onClick={() => onChange({ [key]: NO_FILTERS[key] })}
          aria-label={`Remove filter: ${name}`}
        >
          {name}
          <X size={14} />
        </button>
      ))}
    </fieldset>
  )
}
