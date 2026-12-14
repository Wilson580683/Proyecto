import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { Alert, Badge, Button, Card } from '../components/ui.jsx'
import { categoryLabel } from '../data/categories.js'
import { useInventory } from '../context/InventoryContext.jsx'
import { exportBackupJson, exportBackupXlsx, readBackupJson } from '../lib/backup.js'
import { todayISO } from '../lib/dates.js'
import { parseInventoryWorkbook } from '../lib/importExcel.js'
import { storageSizeKb } from '../lib/storage.js'

export default function DataBackup() {
  const {
    state,
    stats,
    replaceData,
    mergeData,
    resetDemo,
    clearMovements,
    notify,
  } = useInventory()

  const fileRef = useRef(null)
  const [preview, setPreview] = useState(null)
  const [mode, setMode] = useState('replace')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const sizeKb = useMemo(
    () => storageSizeKb(),
    // Se recalcula cuando cambia el estado guardado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state],
  )

  async function handleFile(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setError('')
    setPreview(null)
    setBusy(true)

    try {
      const name = file.name.toLowerCase()
      if (name.endsWith('.json')) {
        const data = await readBackupJson(file)
        setPreview({
          kind: 'json',
          fileName: file.name,
          data,
          materials: data.materials.length,
          entries: data.entries.length,
          exits: data.exits.length,
        })
      } else if (
        name.endsWith('.xlsx') ||
        name.endsWith('.xls') ||
        name.endsWith('.csv')
      ) {
        const result = await parseInventoryWorkbook(file)
        setPreview({
          kind: 'excel',
          fileName: file.name,
          ...result,
        })
      } else {
        setError('Formato no soportado. Use .xlsx, .xls, .csv o .json.')
      }
    } catch (importError) {
      setError(importError.message ?? 'No se pudo leer el archivo.')
    } finally {
      setBusy(false)
    }
  }

  function resetFileInput() {
    if (fileRef.current) fileRef.current.value = ''
  }

  function cancelPreview() {
    setPreview(null)
    setError('')
    resetFileInput()
  }

  function confirmImport() {
    if (!preview) return

    if (preview.kind === 'json') {
      if (mode === 'replace') replaceData(preview.data)
      else mergeData(preview.data)
      notify(
        'success',
        `Respaldo restaurado (${mode === 'replace' ? 'reemplazando' : 'fusionando'}): ${preview.materials} artículos, ${preview.entries} entradas y ${preview.exits} salidas.`,
      )
    } else {
      const stamp = Date.now()
      const materials = preview.materials.map((material, index) => ({
        id: `mat-imp-${stamp}-${index}`,
        code: material.code,
        description: material.description,
        category: material.category,
        createdAt: todayISO(),
      }))
      const entries = preview.materials
        .filter((material) => material.stock > 0)
        .map((material, index) => ({
          id: `ent-imp-${stamp}-${index}`,
          invoiceNumber: 'CARGA INICIAL',
          materialCode: material.code,
          description: material.description,
          date: todayISO(),
          quantity: material.stock,
        }))

      const payload = { materials, entries, exits: [] }
      if (mode === 'replace') replaceData(payload)
      else mergeData(payload)

      notify(
        'success',
        `Excel importado: ${materials.length} artículos y ${entries.length} saldos iniciales (${mode === 'replace' ? 'reemplazando' : 'fusionando'}).`,
      )
    }

    cancelPreview()
  }

  function handleResetDemo() {
    if (
      !window.confirm(
        'Se restablecerán el catálogo y los movimientos de demostración, descartando los datos actuales. ¿Continuar?',
      )
    ) {
      return
    }
    resetDemo()
    notify('success', 'Datos de demostración restablecidos.')
  }

  function handleClearMovements() {
    if (
      !window.confirm(
        'Se eliminarán TODAS las entradas y salidas. Los 480 artículos quedarán con stock 0. ¿Continuar?',
      )
    ) {
      return
    }
    clearMovements()
    notify('info', 'Movimientos eliminados. Todo el catálogo quedó en stock 0.')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Menú principal
      </Link>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Respaldo e Importación
          </h1>
          <p className="text-sm text-slate-500">
            Los datos viven en este navegador. Exporte una copia antes de
            limpiar el navegador o cambiar de equipo.
          </p>
        </div>
        <Badge tone="slate">
          {stats.materials} artículos · {stats.entries + stats.exits} movimientos ·{' '}
          ~{sizeKb} KB usados
        </Badge>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card
          title="Exportar respaldo"
          subtitle="Descargue una copia de seguridad completa"
          accent="dark"
          icon={<Download className="h-5 w-5" />}
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3 rounded-lg border border-line bg-sand/50 p-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <FileJson className="h-4 w-4 text-morado" />
                  Respaldo JSON
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Catálogo y movimientos completos. Ideal para restaurar tal
                  cual.
                </p>
              </div>
              <Button
                variant="dark"
                onClick={() => {
                  exportBackupJson(state)
                  notify('success', 'Respaldo JSON descargado.')
                }}
              >
                Exportar
              </Button>
            </div>

            <div className="flex items-start justify-between gap-3 rounded-lg border border-line bg-sand/50 p-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  Respaldo Excel
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Hojas: Materiales (con totales), Entradas, Salidas y
                  Departamentos.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await exportBackupXlsx(state)
                    notify('success', 'Respaldo Excel descargado.')
                  } catch (error) {
                    notify('error', `No se pudo exportar: ${error.message}`)
                  }
                }}
              >
                Exportar
              </Button>
            </div>

            <Alert tone="info">
              El respaldo es un archivo local: guárdelo en un pendrive o en la
              nube institucional.
            </Alert>
          </div>
        </Card>

        <Card
          title="Importar datos"
          subtitle="Hoja de cálculo original o respaldo JSON"
          accent="azul"
          icon={<Upload className="h-5 w-5" />}
        >
          <div className="space-y-3">
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/json"
              onChange={handleFile}
              disabled={busy}
              className="block w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-azul file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:border-slate-400"
            />
            <p className="text-[11px] leading-relaxed text-slate-500">
              <strong>Excel original:</strong> se detectan las columnas
              CÓDIGO, DESCRIPCIÓN, STOCK / ENTRADA-SALIDA y los encabezados de
              área. El saldo se convierte en una entrada “CARGA INICIAL”.
              <br />
              <strong>JSON:</strong> restaura catálogo y movimientos completos.
            </p>

            {busy ? (
              <p className="text-xs font-medium text-slate-500">
                Leyendo archivo…
              </p>
            ) : null}

            {error ? <Alert tone="error">{error}</Alert> : null}

            {preview ? (
              <div className="rounded-lg border border-azul/30 bg-azul/5 p-3">
                <p className="text-xs font-semibold text-slate-800">
                  Vista previa · {preview.fileName}
                </p>

                {preview.kind === 'excel' ? (
                  <>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Hoja detectada: <strong>{preview.sheetName}</strong> ·{' '}
                      {preview.materials.length} artículos
                      {preview.skipped ? ` · ${preview.skipped} omitidos` : ''}
                    </p>
                    <div className="mt-2 max-h-40 overflow-auto rounded border border-slate-200 bg-white">
                      <table className="w-full text-left text-[11px]">
                        <thead className="sticky top-0 bg-slate-100 uppercase text-slate-500">
                          <tr>
                            <th className="px-2 py-1 font-semibold">Código</th>
                            <th className="px-2 py-1 font-semibold">Descripción</th>
                            <th className="px-2 py-1 font-semibold">Área</th>
                            <th className="px-2 py-1 text-right font-semibold">Stock</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {preview.materials.slice(0, 8).map((material) => (
                            <tr key={material.code}>
                              <td className="px-2 py-1 font-mono">{material.code}</td>
                              <td className="max-w-[14rem] truncate px-2 py-1">
                                {material.description}
                              </td>
                              <td className="px-2 py-1">
                                {categoryLabel(material.category)}
                              </td>
                              <td className="px-2 py-1 text-right tabular-nums">
                                {material.stock}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {preview.warnings?.length ? (
                      <details className="mt-2 text-[11px] text-amber-800">
                        <summary className="cursor-pointer font-semibold">
                          {preview.warnings.length} advertencia(s)
                        </summary>
                        <ul className="mt-1 max-h-24 list-disc space-y-0.5 overflow-auto pl-4">
                          {preview.warnings.slice(0, 30).map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      </details>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-600">
                    {preview.materials} artículos · {preview.entries} entradas ·{' '}
                    {preview.exits} salidas · así se restaura el inventario
                    completo.
                  </p>
                )}

                <fieldset className="mt-3">
                  <legend className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Modo de importación
                  </legend>
                  <div className="mt-1 flex flex-col gap-1.5 text-[11px] text-slate-700">
                    <label className="flex items-start gap-2">
                      <input
                        type="radio"
                        name="import-mode"
                        value="replace"
                        checked={mode === 'replace'}
                        onChange={() => setMode('replace')}
                        className="mt-0.5 accent-azul"
                      />
                      <span>
                        <strong>Reemplazar todo</strong> (recomendado para el
                        Excel original)
                      </span>
                    </label>
                    <label className="flex items-start gap-2">
                      <input
                        type="radio"
                        name="import-mode"
                        value="merge"
                        checked={mode === 'merge'}
                        onChange={() => setMode('merge')}
                        className="mt-0.5 accent-azul"
                      />
                      <span>
                        <strong>Fusionar</strong>: agrega/actualiza artículos y
                        suma los movimientos importados
                      </span>
                    </label>
                  </div>
                </fieldset>

                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="ghost" onClick={cancelPreview}>
                    Cancelar
                  </Button>
                  <Button variant="azul" onClick={confirmImport}>
                    <Upload className="h-4 w-4" />
                    Confirmar importación
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      <section className="mt-4 rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="rounded-lg bg-red-50 p-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800">
              Zona de riesgo
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Estas acciones modifican masivamente el inventario. Exporte un
              respaldo antes de continuar.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleResetDemo}>
                <RefreshCw className="h-4 w-4" />
                Restablecer datos demo
              </Button>
              <Button variant="danger" onClick={handleClearMovements}>
                <Trash2 className="h-4 w-4" />
                Vaciar movimientos (stock 0)
              </Button>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
        <Database className="h-3.5 w-3.5" />
        Almacenamiento: localStorage del navegador · clave “upt-almacen:v1”.
        No se envía información a ningún servidor.
      </p>
    </div>
  )
}
