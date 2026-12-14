import { useId, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useInventory } from '../context/InventoryContext.jsx'
import { categoryLabel } from '../data/categories.js'
import { matchesMaterial, normalizeCode } from '../lib/codes.js'
import { inputClass, monoClass } from './ui.jsx'

/**
 * Buscador/autocompletado de materiales por código, código original o
 * palabras de la descripción. Selecciona un material del catálogo.
 */
export default function MaterialPicker({
  value,
  onSelect,
  placeholder = 'Código o descripción del material…',
  disabled = false,
  id,
}) {
  const { materials } = useInventory()
  const generatedId = useId()
  const inputId = id ?? generatedId
  const listRef = useRef(null)
  const [query, setQuery] = useState(value ?? '')
  const [syncedValue, setSyncedValue] = useState(value ?? '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  // Ajuste de estado cuando el formulario reinicia/limpia el material.
  // Si el usuario está escribiendo (texto que no es un código válido) no se
  // pisa lo escrito; si el valor externo se vacía tras una selección, se limpia.
  if ((value ?? '') !== syncedValue) {
    const next = value ?? ''
    setSyncedValue(next)
    const queryIsKnownCode = materials.some(
      (material) => material.code === normalizeCode(query),
    )
    if (next) {
      setQuery(next)
    } else if (queryIsKnownCode || query === '') {
      setQuery('')
    }
  }

  const filtered = useMemo(() => {
    const list = materials
      .filter((material) => matchesMaterial(material, query))
      .slice(0, 8)
    return list
  }, [materials, query])

  function commit(material) {
    if (!material) return
    onSelect?.(material)
    setQuery(material.code)
    setOpen(false)
    setActive(0)
  }

  function handleChange(event) {
    const text = event.target.value
    setQuery(text)
    setOpen(true)
    setActive(0)

    if (!text.trim()) {
      onSelect?.(null)
      return
    }

    const exact = materials.find(
      (material) => material.code === normalizeCode(text),
    )
    onSelect?.(exact ?? null)
  }

  function handleBlur() {
    window.setTimeout(() => setOpen(false), 120)
  }

  function handleKeyDown(event) {
    if (!open) {
      if (event.key === 'ArrowDown') setOpen(true)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((current) => Math.min(current + 1, filtered.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (filtered[active]) commit(filtered[active])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        id={inputId}
        type="text"
        value={query}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${inputId}-list`}
        className={`${inputClass} pl-9 pr-9 ${monoClass} font-medium`}
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery('')
            onSelect?.(null)
            setOpen(false)
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Limpiar material"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}

      {open && query.trim() ? (
        <ul
          id={`${inputId}-list`}
          ref={listRef}
          className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-slate-500">
              Sin coincidencias para “{query}”.
            </li>
          ) : (
            filtered.map((material, index) => (
              <li key={material.code}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commit(material)}
                  onMouseEnter={() => setActive(index)}
                  className={`flex w-full items-start gap-2 px-3 py-2 text-left transition ${
                    index === active ? 'bg-sand' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className={`${monoClass} shrink-0 font-semibold text-ink`}>
                    {material.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-slate-700">
                      {material.description}
                    </span>
                    <span className="block text-[10px] uppercase tracking-wide text-slate-400">
                      {categoryLabel(material.category)}
                      {material.legacyCode
                        ? ` · antes: ${material.legacyCode}`
                        : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
