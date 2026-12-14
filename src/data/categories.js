// Áreas / categorías canónicas del inventario (anexo §6 de la especificación).
// El valor `id` es el que se guarda en los datos; `label` es solo para mostrar.

export const CATEGORIES = [
  { id: 'PAPELERIA', label: 'Papelería' },
  { id: 'PLOMERIA GALVANIZADO', label: 'Plomería Galvanizado' },
  { id: 'PLOMERIA PLASTICO', label: 'Plomería Plástico' },
  { id: 'HERRERIA', label: 'Herrería' },
  { id: 'TRANSPORTE', label: 'Transporte' },
  { id: 'JARDINERIA', label: 'Jardinería' },
  { id: 'FERRETERIA', label: 'Ferretería' },
  { id: 'LIMPIEZA', label: 'Limpieza' },
  { id: 'VARIOS', label: 'Varios' },
  { id: 'ELECTRICIDAD', label: 'Electricidad' },
  { id: 'REFRIGERACION', label: 'Refrigeración' },
]

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id)

const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label]),
)

export function categoryLabel(id) {
  return CATEGORY_LABELS[id] ?? id
}

const CATEGORY_RANK = new Map(CATEGORIES.map((category, index) => [category.id, index]))

/** Orden institucional de las áreas (Papelería primero, Refrigeración al final). */
export function categoryRank(id) {
  return CATEGORY_RANK.get(id) ?? CATEGORY_RANK.size
}

const CATEGORY_KEYWORDS = [
  { id: 'PLOMERIA GALVANIZADO', test: /GALVANIZ/ },
  { id: 'PLOMERIA PLASTICO', test: /PLOMER|PLASTIC/ },
  { id: 'PAPELERIA', test: /PAPELER/ },
  { id: 'HERRERIA', test: /HERRER/ },
  { id: 'TRANSPORTE', test: /TRANSPORTE/ },
  { id: 'JARDINERIA', test: /JARDIN/ },
  { id: 'FERRETERIA', test: /FERRETER/ },
  { id: 'LIMPIEZA', test: /LIMPIEZA/ },
  { id: 'ELECTRICIDAD', test: /ELECTRIC/ },
  { id: 'REFRIGERACION', test: /REFRIGER/ },
  { id: 'VARIOS', test: /VARIOS/ },
]

/** Convierte textos del Excel ("INV. LIMPIEZA", "PLOMERIA PLASTICO"…) en una categoría canónica. */
export function canonicalCategory(raw) {
  const text = String(raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim()
  if (!text) return null
  if (CATEGORY_LABELS[text]) return text
  const byLabel = CATEGORIES.find(
    (c) => c.label.toUpperCase() === text,
  )
  if (byLabel) return byLabel.id
  const found = CATEGORY_KEYWORDS.find((k) => k.test.test(text))
  return found ? found.id : null
}
