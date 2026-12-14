import { useState } from 'react'
import { ArrowDownToLine, Eraser, Package } from 'lucide-react'
import { categoryLabel } from '../../data/categories.js'
import { useInventory } from '../../context/InventoryContext.jsx'
import { todayISO, formatDate } from '../../lib/dates.js'
import MaterialPicker from '../MaterialPicker.jsx'
import { Badge, Button, Card, Field, inputClass, monoClass } from '../ui.jsx'

export default function EntryForm() {
  const { stockIndex, addEntry, notify } = useInventory()
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [date, setDate] = useState(todayISO())
  const [material, setMaterial] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [error, setError] = useState('')
  const [pickerKey, setPickerKey] = useState(0)

  const stock = material ? (stockIndex.get(material.code)?.stock ?? 0) : null

  function reset() {
    setInvoiceNumber('')
    setDate(todayISO())
    setMaterial(null)
    setQuantity('')
    setError('')
    // Remonta el buscador para borrar también el texto de búsqueda libre.
    setPickerKey((key) => key + 1)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const result = addEntry({
      invoiceNumber,
      materialCode: material?.code,
      date,
      quantity: Number(quantity),
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    notify(
      'success',
      `Entrada registrada: ${result.entry.quantity} × ${result.entry.materialCode} (${result.entry.description}).`,
    )
    reset()
  }

  return (
    <Card
      title="Entrada de Material"
      subtitle="Registro de facturas recibidas"
      accent="morado"
      icon={<ArrowDownToLine className="h-5 w-5" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Factura Nº *" htmlFor="entry-invoice">
            <input
              id="entry-invoice"
              type="text"
              value={invoiceNumber}
              onChange={(event) => {
                setInvoiceNumber(event.target.value)
                setError('')
              }}
              placeholder="FAC-0045"
              autoComplete="off"
              className={inputClass}
            />
          </Field>
          <Field label="Fecha *" htmlFor="entry-date">
            <input
              id="entry-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Código del material *" htmlFor="entry-material">
          <MaterialPicker
            key={pickerKey}
            id="entry-material"
            value={material?.code ?? ''}
            onSelect={(next) => {
              setMaterial(next)
              setError('')
            }}
          />
        </Field>

        {material ? (
          <div className="rounded-lg border border-morado/20 bg-morado/5 px-3 py-2.5 text-xs">
            <p className="font-semibold text-slate-800">{material.description}</p>
            <p className="mt-1 flex items-center gap-2 text-slate-500">
              <span className={`${monoClass} font-semibold text-morado-dark`}>
                {material.code}
              </span>
              <Badge tone="purple">{categoryLabel(material.category)}</Badge>
              <span className="ml-auto inline-flex items-center gap-1 font-medium text-slate-600">
                <Package className="h-3.5 w-3.5" />
                Stock actual: <strong className="text-ink">{stock}</strong>
              </span>
            </p>
          </div>
        ) : null}

        <Field
          label="Cantidad *"
          hint="Número entero mayor o igual a 1."
          error={error}
          htmlFor="entry-quantity"
        >
          <input
            id="entry-quantity"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value)
              setError('')
            }}
            placeholder="0"
            className={inputClass}
          />
        </Field>

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="outline" onClick={reset}>
            <Eraser className="h-4 w-4" />
            Limpiar
          </Button>
          <Button
            type="submit"
            variant="morado"
            disabled={!invoiceNumber.trim() || !material || Number(quantity) < 1}
          >
            <ArrowDownToLine className="h-4 w-4" />
            Guardar Entrada
          </Button>
        </div>

        {!material && invoiceNumber.trim() ? (
          <p className="text-right text-[11px] text-slate-400">
            Fecha seleccionada: {formatDate(date)}
          </p>
        ) : null}
      </form>
    </Card>
  )
}
