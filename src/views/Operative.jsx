import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  Boxes,
} from 'lucide-react'
import EntryForm from '../components/forms/EntryForm.jsx'
import ExitForm from '../components/forms/ExitForm.jsx'
import NewMaterialForm from '../components/forms/NewMaterialForm.jsx'
import EntriesTable from '../components/tables/EntriesTable.jsx'
import ExitsTable from '../components/tables/ExitsTable.jsx'
import StockTable from '../components/tables/StockTable.jsx'
import { useInventory } from '../context/InventoryContext.jsx'

export default function Operative() {
  const { stats } = useInventory()
  const [tab, setTab] = useState('stock')

  const TABS = [
    {
      id: 'stock',
      label: 'Stock de materiales',
      icon: Boxes,
      count: stats.materials,
      content: <StockTable />,
    },
    {
      id: 'entries',
      label: 'Entradas',
      icon: ArrowDownToLine,
      count: stats.entries,
      content: <EntriesTable />,
    },
    {
      id: 'exits',
      label: 'Salidas',
      icon: ArrowUpFromLine,
      count: stats.exits,
      content: <ExitsTable />,
    },
  ]

  const active = TABS.find((item) => item.id === tab) ?? TABS[0]

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Menú principal
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Gestión Operativa
          </h1>
          <p className="text-sm text-slate-500">
            {stats.materials} artículos · {stats.withStock} con stock ·{' '}
            {stats.outOfStock} agotados
          </p>
        </div>
        <Link
          to="/datos"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
        >
          Respaldo e importación
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <NewMaterialForm />
        <EntryForm />
        <ExitForm />
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1">
            {TABS.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                  tab === id
                    ? 'bg-ink text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                <span
                  className={`rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                    tab === id
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Actualización en tiempo real · datos guardados en este navegador
          </p>
        </div>
        {active.content}
      </section>
    </div>
  )
}
