import { Link } from 'react-router-dom'
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Boxes,
  Database,
  LayoutDashboard,
  Package,
  PackageX,
  TrendingUp,
} from 'lucide-react'
import InstitutionalBanner from '../components/InstitutionalBanner.jsx'
import { useInventory } from '../context/InventoryContext.jsx'

const STAT_CARDS = [
  {
    key: 'materials',
    label: 'Artículos registrados',
    icon: Package,
    tone: 'text-terracotta bg-terracotta/10',
  },
  {
    key: 'withStock',
    label: 'Con stock disponible',
    icon: TrendingUp,
    tone: 'text-emerald-600 bg-emerald-50',
  },
  {
    key: 'outOfStock',
    label: 'Agotados',
    icon: PackageX,
    tone: 'text-red-600 bg-red-50',
  },
  {
    key: 'totalUnits',
    label: 'Unidades en stock',
    icon: Boxes,
    tone: 'text-azul-dark bg-azul/10',
  },
]

export default function Home() {
  const { stats } = useInventory()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        <div className="bg-gradient-to-br from-sand via-white to-white px-5 py-5 sm:px-8">
          <InstitutionalBanner />
        </div>

        <div className="border-t border-line px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
                Sistema de Gestión de Inventario
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Departamento de Almacén · UPT Valencia
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Control local de entradas, salidas y stock de materiales. Toda
                la información se guarda en este navegador; use el módulo de
                respaldo para conservar una copia.
              </p>
            </div>
            <Link
              to="/operativa"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta-dark"
            >
              <LayoutDashboard className="h-4 w-4" />
              Ir a Gestión Operativa
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {STAT_CARDS.map(({ key, label, icon: Icon, tone }) => (
              <div
                key={key}
                className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3"
              >
                <span className={`rounded-lg p-2 ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="text-xl font-bold tabular-nums text-ink">
                    {stats[key]}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          Accesos rápidos
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MenuCard
            to="/operativa"
            title="Gestión Operativa"
            description="Nuevo registro, entrada, salida y tablas maestras del inventario."
            icon={LayoutDashboard}
            accent="bg-terracotta"
            badge={`${stats.entries} entradas · ${stats.exits} salidas`}
          />
          <MenuCard
            to="/reportes/entradas"
            title="Reporte de Entrada"
            description="Facturas recibidas con filtro por fecha y material."
            icon={ArrowDownToLine}
            accent="bg-morado"
            badge="Imprimir / Excel"
          />
          <MenuCard
            to="/reportes/salidas"
            title="Reporte de Salida"
            description="Despachos por departamento, fecha y material."
            icon={ArrowUpFromLine}
            accent="bg-azul"
            badge="Imprimir / Excel"
          />
          <MenuCard
            to="/reportes/stock"
            title="Reporte de Stock"
            description="Inventario disponible por área, con totales generales."
            icon={Boxes}
            accent="bg-emerald-600"
            badge={`${stats.withStock} con stock`}
          />
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800">
            Flujo de trabajo
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Registre el artículo',
                text: 'Si el material no está en el catálogo, créelo con su área y descripción.',
              },
              {
                step: '2',
                title: 'Cargue entradas',
                text: 'Registre la factura y la cantidad recibida; el stock se actualiza solo.',
              },
              {
                step: '3',
                title: 'Despache salidas',
                text: 'Indique solicitud, departamento y quién retira. No permite stock negativo.',
              },
            ].map(({ step, title, text }) => (
              <li key={step} className="rounded-xl bg-sand/70 p-3">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                  {step}
                </span>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <Link
          to="/datos"
          className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
        >
          <div>
            <span className="inline-flex rounded-lg bg-slate-100 p-2 text-slate-600">
              <Database className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-sm font-bold uppercase tracking-wide text-slate-800">
              Respaldo e Importación
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Exporte su inventario a JSON o Excel, importe la hoja de cálculo
              original y restaure datos de demostración.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-ink">
            Administrar datos
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </section>
    </div>
  )
}

function MenuCard({ to, title, description, icon: Icon, accent, badge }) {
  return (
    <Link
      to={to}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <span className="inline-flex w-fit rounded-lg bg-sand p-2 text-slate-700">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-base font-bold text-ink">{title}</h3>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500">
        {description}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {badge}
        </span>
        <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600" />
      </div>
    </Link>
  )
}
