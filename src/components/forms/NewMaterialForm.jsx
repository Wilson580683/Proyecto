import { useMemo, useState } from 'react'
import { Eraser, Plus } from 'lucide-react'
import { CATEGORIES } from '../../data/categories.js'
import { useInventory } from '../../context/InventoryContext.jsx'
import { nextMaterialCode } from '../../lib/codes.js'
import { Alert, Button, Card, Field, inputClass, labelClass, monoClass } from '../ui.jsx'

export default function NewMaterialForm() {
  const { materials, addMaterial, notify } = useInventory()
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0].id)
  const [error, setError] = useState('')

  const cleanDescription = description.trim().replace(/\s+/g, ' ').toUpperCase()

  const nextCode = useMemo(
    () => nextMaterialCode(materials, cleanDescription),
    [materials, cleanDescription],
  )

  const duplicate =
    cleanDescription.length > 0 &&
    materials.some(
      (material) => material.description.toUpperCase() === cleanDescription,
    )

  function reset() {
    setDescription('')
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const result = addMaterial({ description, category })
    if (!result.ok) {
      setError(result.error)
      return
    }
    notify(
      'success',
      `Artículo ${result.material.code} registrado con stock inicial 0.`,
    )
    reset()
  }

  return (
    <Card
      title="Nuevo Registro"
      subtitle="Alta de artículos en el catálogo maestro"
      accent="terracotta"
      icon={<Plus className="h-5 w-5" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="new-category">
            Área / Categoría *
          </label>
          <select
            id="new-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={inputClass}
          >
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <Field
          label="Código"
          hint="Autogenerado: prefijo de la descripción + correlativo global."
          htmlFor="new-code"
        >
          <input
            id="new-code"
            type="text"
            value={nextCode}
            readOnly
            className={`${inputClass} ${monoClass} bg-slate-50 font-semibold text-terracotta`}
          />
        </Field>

        <Field
          label="Descripción *"
          htmlFor="new-description"
          error={error}
        >
          <input
            id="new-description"
            type="text"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value.toUpperCase())
              setError('')
            }}
            placeholder="EJ. HOJA TIPO CARTA"
            autoComplete="off"
            className={inputClass}
          />
        </Field>

        {duplicate ? (
          <Alert tone="warning">
            Ya existe un artículo con esta descripción. Use otra descripción
            para evitar duplicados.
          </Alert>
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="outline" onClick={reset} disabled={!description}>
            <Eraser className="h-4 w-4" />
            Limpiar
          </Button>
          <Button
            type="submit"
            variant="terracotta"
            disabled={!cleanDescription || duplicate}
          >
            <Plus className="h-4 w-4" />
            Guardar Registro
          </Button>
        </div>
      </form>
    </Card>
  )
}
