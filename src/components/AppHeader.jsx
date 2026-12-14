import { NavLink } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Database,
  LayoutDashboard,
  Warehouse,
} from 'lucide-react'

const LINKS = [
  { to: '/', label: 'Inicio', icon: Warehouse, end: true },
  { to: '/operativa', label: 'Gestión Operativa', icon: LayoutDashboard },
  { to: '/reportes/entradas', label: 'Reporte Entrada', icon: ArrowDownToLine },
  { to: '/reportes/salidas', label: 'Reporte Salida', icon: ArrowUpFromLine },
  { to: '/reportes/stock', label: 'Reporte Stock', icon: Boxes },
  { to: '/datos', label: 'Respaldo', icon: Database },
]

export default function AppHeader() {
  return (
    <header className="app-chrome sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Warehouse className="h-4 w-4 shrink-0 text-amber-300" />
            <p className="truncate text-xs font-semibold uppercase tracking-wider">
              Departamento de Almacén · UPT Valencia
            </p>
          </div>
          <p className="hidden shrink-0 items-center gap-1.5 text-[11px] text-slate-300 sm:flex">
            <Database className="h-3.5 w-3.5" />
            Almacenamiento local del navegador
          </p>
        </div>
      </div>

      <nav className="mx-auto max-w-7xl px-4 sm:px-6">
        <ul className="flex items-stretch gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="shrink-0">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                    isActive
                      ? 'bg-sand text-ink'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
