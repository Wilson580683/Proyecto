import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileSpreadsheet, Printer } from 'lucide-react'
import InstitutionalBanner from './InstitutionalBanner.jsx'
import { Button } from './ui.jsx'
import { formatDateLong, todayISO } from '../lib/dates.js'

/**
 * Marco común de los 3 reportes institucionales: cintillo, título,
 * criterios aplicados, tabla, firma y botones de impresión/exportación.
 */
export default function ReportLayout({
  title,
  subtitle,
  criteria,
  onExport,
  exportDisabled = false,
  children,
}) {
  // Nombre sugerido al guardar como PDF.
  useEffect(() => {
    const previous = document.title
    document.title = `${title} · UPT Valencia`
    return () => {
      document.title = previous
    }
  }, [title])

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Menú principal
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onExport} disabled={exportDisabled}>
            <FileSpreadsheet className="h-4 w-4" />
            Exportar a Excel
          </Button>
          <Button variant="dark" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Imprimir / PDF
          </Button>
        </div>
      </div>

      <article className="report-sheet mx-auto w-full max-w-[8.5in] rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <InstitutionalBanner />

        <div className="mt-5 text-center">
          <h1 className="text-[15px] font-bold uppercase tracking-[0.18em] text-slate-800">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
              {subtitle}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-2 border-y border-slate-200 py-2 text-[11px] text-slate-600">
          <p className="max-w-[70%] leading-snug">{criteria}</p>
          <p className="whitespace-nowrap">
            Emitido: {formatDateLong(todayISO())}
          </p>
        </div>

        <div className="mt-4">{children}</div>

        <div className="print-avoid-break mt-16 text-center text-[11px] text-slate-700">
          <div className="mx-auto w-64 border-t border-slate-500 pt-1.5 font-semibold">
            Jefe Dpto. Almacén
          </div>
        </div>
      </article>
    </div>
  )
}

/**
 * Tabla de reporte con encabezado repetido al imprimir y fila de totales.
 */
export function ReportTable({ columns, rows, footer, emptyText }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12px] text-slate-800">
        <thead>
          <tr className="bg-slate-100 text-[10px] uppercase tracking-wider">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`border border-slate-300 px-2 py-1.5 font-bold ${
                  column.align === 'right'
                    ? 'text-right'
                    : column.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="border border-slate-300 px-2 py-4 text-center text-slate-500"
              >
                {emptyText ?? 'Sin registros para los filtros seleccionados.'}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={row.key ?? rowIndex}
                className="align-top odd:bg-white even:bg-slate-50/60"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`border border-slate-300 px-2 py-1.5 ${
                      column.align === 'right'
                        ? 'text-right tabular-nums'
                        : column.align === 'center'
                          ? 'text-center'
                          : ''
                    } ${column.className ?? ''}`}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        {footer ? (
          <tfoot>
            <tr className="bg-slate-50 font-bold">
              {footer.map((cell, index) => (
                <td
                  key={index}
                  colSpan={cell.colSpan}
                  className={`border border-slate-300 px-2 py-1.5 ${
                    cell.align === 'right' ? 'text-right tabular-nums' : ''
                  }`}
                >
                  {cell.content}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  )
}
