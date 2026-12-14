import { useState } from 'react'
import { ArrowUpFromLine, Eraser, Package, User } from 'lucide-react'
import { useInventory } from '../../context/InventoryContext.jsx'
import { findDepartment } from '../../data/departments.js'
import { todayISO } from '../../lib/dates.js'
import DepartmentPicker from '../DepartmentPicker.jsx'
import MaterialPicker from '../MaterialPicker.jsx'
import { Alert, Button, Card, Field, inputClass, monoClass } from '../ui.jsx'

export default function ExitForm() {
  const { stockOf, addExit, notify } = useInventory()
  const [requestNumber, setRequestNumber] = useState('')
  const [date, setDate] = useState(todayISO())
  const [material, setMaterial] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [departmentCode, setDepartmentCode] = useState('')
  const [withdrawnBy, setWithdrawnBy] = useState('')
  const [error, setError] = useState('')
  const [pickerKey, setPickerKey] = useState(0)

  const available = material ? stockOf(material.code) : null
  const qty = Number(quantity)
  const insufficient =
    material !== null && Number.isFinite(qty) && qty > 0 && qty > available
  const department = findDepartment(departmentCode)
  const departmentInvalid = Boolean(departmentCode.trim()) && !department

  function reset() {
    setRequestNumber('')
    setDate(todayISO())
    setMaterial(null)
    setQuantity('')
    setDepartmentCode('')
    setWithdrawnBy('')
    setError('')
    // Remonta los buscadores para borrar también el texto de búsqueda libre.
    setPickerKey((key) => key + 1)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (departmentInvalid) {
      setError('Código de departamento no válido.')
      return
    }
    const result = addExit({
      requestNumber,
      materialCode: material?.code,
      date,
      quantity: qty,
      departmentCode,
      withdrawnBy,
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    notify(
      'success',
      `Salida registrada: ${result.exit.quantity} × ${result.exit.materialCode} para ${result.exit.departmentName}.`,
    )
    reset()
  }

  return (
    <Card
      title="Salida de Material"
      subtitle="Despacho contra solicitud y departamento"
      accent="azul"
      icon={<ArrowUpFromLine className="h-5 w-5" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Solicitud Nº *" htmlFor="exit-request">
            <input
              id="exit-request"
              type="text"
              value={requestNumber}
              onChange={(event) => {
                setRequestNumber(event.target.value)
                setError('')
              }}
              placeholder="SOL-012"
              autoComplete="off"
              className={inputClass}
            />
          </Field>
          <Field label="Fecha *" htmlFor="exit-date">
            <input
              id="exit-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Código del material *" htmlFor="exit-material">
          <MaterialPicker
            key={`material-${pickerKey}`}
            id="exit-material"
            value={material?.code ?? ''}
            onSelect={(next) => {
              setMaterial(next)
              setError('')
            }}
          />
        </Field>

        {material ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-azul/20 bg-azul/5 px-3 py-2.5 text-xs">
            <p className="min-w-0 flex-1 truncate font-semibold text-slate-800">
              {material.description}
            </p>
            <span className={`${monoClass} font-semibold text-azul-dark`}>
              {material.code}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 font-medium text-slate-600 ring-1 ring-slate-200">
              <Package className="h-3.5 w-3.5" />
              Disponible: <strong className="text-ink">{available}</strong>
            </span>
          </div>
        ) : null}

        <Field
          label="Cantidad *"
          hint="Entero ≥ 1 y no mayor al stock disponible."
          htmlFor="exit-quantity"
        >
          <input
            id="exit-quantity"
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

        <Field label="Departamento solicitante *" htmlFor="exit-department">
          <DepartmentPicker
            key={`department-${pickerKey}`}
            id="exit-department"
            value={departmentCode}
            onChange={(code) => {
              setDepartmentCode(code)
              setError('')
            }}
          />
        </Field>

        <Field label="Retira *" htmlFor="exit-person">
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="exit-person"
              type="text"
              value={withdrawnBy}
              onChange={(event) => {
                setWithdrawnBy(event.target.value)
                setError('')
              }}
              placeholder="Nombre y apellido"
              autoComplete="off"
              className={`${inputClass} pl-9`}
            />
          </div>
        </Field>

        {insufficient ? (
          <Alert tone="error">
            Stock insuficiente. Disponible: {available} unidades.
          </Alert>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="outline" onClick={reset}>
            <Eraser className="h-4 w-4" />
            Limpiar
          </Button>
          <Button
            type="submit"
            variant="azul"
            disabled={
              !requestNumber.trim() ||
              !material ||
              qty < 1 ||
              insufficient ||
              !department ||
              !withdrawnBy.trim()
            }
          >
            <ArrowUpFromLine className="h-4 w-4" />
            Guardar Salida
          </Button>
        </div>
      </form>
    </Card>
  )
}
