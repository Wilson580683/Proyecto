import { useId, useMemo, useState } from 'react'
import { Building2, Check, X } from 'lucide-react'
import { DEPARTMENTS } from '../data/departments.js'
import { inputClass, monoClass } from './ui.jsx'

/** Selector/entrada del código de departamento solicitante (con búsqueda). */
export default function DepartmentPicker({
  value,
  onChange,
  placeholder = 'Ej. DEP-12',
  disabled = false,
  id,
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [query, setQuery] = useState(value ?? '')
  const [syncedValue, setSyncedValue] = useState(value ?? '')
  const [open, setOpen] = useState(false)

  if ((value ?? '') !== syncedValue) {
    setSyncedValue(value ?? '')
    setQuery(value ?? '')
  }
  const filtered = useMemo(() => {
    const text = query.trim().toUpperCase()
    if (!text) return DEPARTMENTS.slice(0, 8)
    return DEPARTMENTS.filter(
      (department) =>
        department.code.includes(text) || department.name.includes(text),
    ).slice(0, 8)
  }, [query])

  const resolved = DEPARTMENTS.find(
    (department) => department.code === String(value ?? '').trim().toUpperCase(),
  )

  function handleChange(event) {
    const text = event.target.value
    setQuery(text)
    setOpen(true)
    onChange?.(text.trim().toUpperCase())
  }

  return (
    <div>
      <div className="relative">
        <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={inputId}
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && filtered[0]) {
              event.preventDefault()
              onChange?.(filtered[0].code)
              setQuery(filtered[0].code)
              setOpen(false)
            }
            if (event.key === 'Escape') setOpen(false)
          }}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          className={`${inputClass} pl-9 pr-9 ${monoClass} font-medium`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              onChange?.('')
              setQuery('')
              setOpen(false)
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Limpiar departamento"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}

        {open && filtered.length > 0 ? (
          <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl">
            {filtered.map((department) => (
              <li key={department.code}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange?.(department.code)
                    setQuery(department.code)
                    setOpen(false)
                  }}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left transition hover:bg-slate-50"
                >
                  <span className={`${monoClass} shrink-0 font-semibold text-ink`}>
                    {department.code}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-600">
                    {department.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {resolved ? (
        <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-emerald-700">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {resolved.name}
        </p>
      ) : String(value ?? '').trim() && !open ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">
          Código de departamento no válido
        </p>
      ) : null}
    </div>
  )
}
