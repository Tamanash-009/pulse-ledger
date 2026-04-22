import { Filter, Search, X } from "lucide-react";
import { CATEGORIES, TRANSACTION_TYPES } from "../utils/constants";

function Filters({ filters, setFilters, onReset, resultCount }) {
  const updateField = (field, value) => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [field]: value,
    }));
  };

  return (
    <section className="rounded-[26px] border border-white/40 bg-white/80 p-5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Filter className="h-4 w-4 text-brand-500" />
            Filters & search
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {resultCount} transaction{resultCount === 1 ? "" : "s"} match the current view.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/70 px-3 py-2 text-sm text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
        >
          <X className="h-4 w-4" />
          Clear
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <label className="field-shell xl:col-span-2">
          <span className="field-label">Search title</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => updateField("query", event.target.value)}
              className="field-input pl-10"
              placeholder="Search Petrol, Rent, Salary..."
            />
          </div>
        </label>

        <label className="field-shell">
          <span className="field-label">Category</span>
          <select
            value={filters.category}
            onChange={(event) => updateField("category", event.target.value)}
            className="field-input"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="field-shell">
          <span className="field-label">Type</span>
          <select
            value={filters.type}
            onChange={(event) => updateField("type", event.target.value)}
            className="field-input"
          >
            <option value="all">All types</option>
            {TRANSACTION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-shell">
          <span className="field-label">From</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => updateField("startDate", event.target.value)}
            className="field-input"
          />
        </label>

        <label className="field-shell">
          <span className="field-label">To</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => updateField("endDate", event.target.value)}
            className="field-input"
          />
        </label>
      </div>
    </section>
  );
}

export default Filters;
