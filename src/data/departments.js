// Catálogo de departamentos solicitantes (código -> nombre).
// Es un archivo de configuración: agregue, edite o elimine filas según
// la estructura real de la UPT Valencia. No requiere tocar el resto del código.

export const DEPARTMENTS = [
  { code: 'DEP-01', name: 'DIRECCION GENERAL' },
  { code: 'DEP-02', name: 'SECRETARIA GENERAL' },
  { code: 'DEP-03', name: 'VICERRECTORADO ACADEMICO' },
  { code: 'DEP-04', name: 'VICERRECTORADO ADMINISTRATIVO' },
  { code: 'DEP-05', name: 'COORDINACION DE RECURSOS HUMANOS' },
  { code: 'DEP-06', name: 'COORDINACION DE ADMINISTRACION' },
  { code: 'DEP-07', name: 'COORDINACION DE PRESUPUESTO' },
  { code: 'DEP-08', name: 'DEPARTAMENTO DE CONTABILIDAD' },
  { code: 'DEP-09', name: 'DEPARTAMENTO DE TESORERIA' },
  { code: 'DEP-10', name: 'DEPARTAMENTO DE COMPRAS' },
  { code: 'DEP-11', name: 'DEPARTAMENTO DE BIENES NACIONALES' },
  { code: 'DEP-12', name: 'DEPARTAMENTO DE SISTEMAS' },
  { code: 'DEP-13', name: 'DEPARTAMENTO DE MANTENIMIENTO' },
  { code: 'DEP-14', name: 'SERVICIOS GENERALES' },
  { code: 'DEP-15', name: 'BIBLIOTECA CENTRAL' },
  { code: 'DEP-16', name: 'CONTROL DE ESTUDIOS' },
  { code: 'DEP-17', name: 'COORDINACION DE PREGRADO' },
  { code: 'DEP-18', name: 'COORDINACION DE POSTGRADO' },
  { code: 'DEP-19', name: 'COORDINACION DE EXTENSION' },
  { code: 'DEP-20', name: 'COORDINACION DE INVESTIGACION' },
  { code: 'DEP-21', name: 'BIENESTAR ESTUDIANTIL' },
  { code: 'DEP-22', name: 'DEPORTE' },
  { code: 'DEP-23', name: 'CULTURA' },
  { code: 'DEP-24', name: 'CONSULTORIA JURIDICA' },
  { code: 'DEP-25', name: 'AUDITORIA INTERNA' },
  { code: 'DEP-26', name: 'PLANIFICACION Y EVALUACION' },
  { code: 'DEP-27', name: 'LABORATORIOS' },
  { code: 'DEP-28', name: 'SEGURIDAD Y VIGILANCIA' },
  { code: 'DEP-29', name: 'COMEDOR UNIVERSITARIO' },
  { code: 'DEP-30', name: 'TECNOLOGIA EDUCATIVA' },
]

export const DEPARTMENT_CODES = DEPARTMENTS.map((d) => d.code)

const BY_CODE = new Map(DEPARTMENTS.map((d) => [d.code, d]))

export function findDepartment(rawCode) {
  const code = String(rawCode ?? '').trim().toUpperCase()
  return BY_CODE.get(code) ?? null
}

export function departmentName(code) {
  return findDepartment(code)?.name ?? ''
}
