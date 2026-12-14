// Exportación a Excel (.xlsx) con SheetJS.
// La librería se carga bajo demanda para no penalizar el arranque de la app.

const INSTITUTION_LINES = [
  'REPÚBLICA BOLIVARIANA DE VENEZUELA',
  'MINISTERIO DEL PODER POPULAR PARA LA EDUCACIÓN UNIVERSITARIA',
  'UNIVERSIDAD POLITÉCNICA TERRITORIAL DE VALENCIA',
  'DEPARTAMENTO DE ALMACÉN',
]

async function loadXlsx() {
  return import('xlsx')
}

export async function downloadWorkbook(filename, sheets) {
  const XLSX = await loadXlsx()
  const workbook = XLSX.utils.book_new()

  for (const sheet of sheets) {
    const worksheet = XLSX.utils.aoa_to_sheet(sheet.rows)
    if (sheet.widths) {
      worksheet['!cols'] = sheet.widths.map((width) => ({ wch: width }))
    }
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name.slice(0, 31))
  }

  XLSX.writeFile(workbook, filename)
}

function fileStamp() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

/**
 * Exporta un reporte con encabezado institucional, columnas y totales.
 * `rows` son arrays cuyos valores siguen el orden de `columns`.
 */
export async function exportReportXlsx({
  filename,
  sheetName,
  title,
  meta = [],
  columns,
  rows,
  totals,
}) {
  const aoa = [
    ...INSTITUTION_LINES.map((line) => [line]),
    [],
    [title],
    ...meta.map((line) => [line]),
    [],
    columns,
    ...rows,
  ]

  if (totals) {
    aoa.push([])
    aoa.push(totals)
  }

  await downloadWorkbook(`${fileStamp()}-${filename}.xlsx`, [
    {
      name: sheetName,
      rows: aoa,
      widths: columns.map((_, index) =>
        index === 0 ? 16 : index === 1 ? 46 : 18,
      ),
    },
  ])
}
