# Sistema de Gestión de Inventario de Materiales · UPT Valencia

Aplicación web (SPA) del **Departamento de Almacén** de la Universidad
Politécnica Territorial de Valencia. Reemplaza la hoja de cálculo de Excel
manteniendo su lógica operativa y el formato de los reportes institucionales.

- **100 % local:** sin backend, sin login. Los datos se guardan en el
  `localStorage` del navegador.
- **Catálogo precargado:** 480 artículos en 11 áreas, tomados del anexo §6 de
  la especificación (`spec.md`), con los códigos normalizados.
- **Datos de demostración:** al primer arranque se generan entradas y salidas
  aleatorias (semilla fija) para que las tablas y reportes tengan información.

## Requisitos

- Node.js 20 o superior.

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # build de producción en dist/
npm run preview  # previsualizar el build
npm run lint     # análisis estático (oxlint)
```

## Módulos

| Ruta | Módulo |
| --- | --- |
| `#/` | Inicio: cintillo institucional, estadísticas y accesos rápidos |
| `#/operativa` | Nuevo Registro, Entrada, Salida y tablas en tiempo real |
| `#/reportes/entradas` | Reporte de entrada (fechas, material, total general) |
| `#/reportes/salidas` | Reporte de salida (departamento, fechas, material) |
| `#/reportes/stock` | Reporte de stock (área, búsqueda, ocultar agotados) |
| `#/datos` | Respaldo, importación y datos de demostración |

Los reportes se imprimen con `Imprimir / PDF` (tamaño Carta, cintillo,
tabla paginada y firma del Jefe de Almacén) o se exportan a `.xlsx`.

## Reglas de negocio

- **Stock calculado:** `stock = Σ entradas − Σ salidas`. Nunca se edita a mano.
- **Código de artículo:** solo lectura, autogenerado como
  `prefijo de la descripción + correlativo global` (p. ej. `HOJA1131`).
- **Salidas:** no admite cantidades mayores al stock disponible ni códigos de
  departamento fuera del catálogo.
- **Descripciones:** obligatorias, sin duplicados y forzadas a mayúsculas.
- **Códigos normalizados:** los códigos con espacios del Excel original
  (`CAJA 1000`) se guardan como `CAJA1000` y el original queda en
  `legacyCode` para búsquedas.

## Estructura

```
src/
├─ context/InventoryContext.jsx   Estado global + persistencia
├─ data/
│  ├─ materials.js                Catálogo semilla (480 artículos)
│  ├─ categories.js               Las 11 áreas canónicas
│  ├─ departments.js              Catálogo de departamentos (editable)
│  ├─ people.js                   Nombres de ejemplo para "Retira"
│  └─ seed.js                     Movimientos de demostración
├─ lib/
│  ├─ stock.js                    Cálculo de stock
│  ├─ codes.js                    Normalización y correlativos
│  ├─ storage.js                  localStorage (clave upt-almacen:v1)
│  ├─ importExcel.js              Lector de la hoja original
│  ├─ exportExcel.js              Exportación de reportes
│  └─ backup.js                   Respaldo JSON / Excel
├─ components/                    Formularios, tablas, selectores, reportes
└─ views/                         Inicio, operativa, reportes y respaldo
```

## Personalización

- **Departamentos:** editar `src/data/departamentos.js` (código → nombre). No
  requiere cambios en componentes.
- **Categorías:** editar `src/data/categories.js`.
- **Logos del cintillo:** reemplazar `src/assets/banner-upt.svg` por el arte
  institucional definitivo (mismo formato o un PNG/SVG equivalente).
- **Datos demo:** botón *Restablecer datos demo* en `#/datos`.

## Importación

El importador acepta:

1. **`.xlsx` / `.xls` / `.csv`** de la hoja original. Detecta encabezados
   (`CÓDIGO`, `DESCRIPCIÓN`, `STOCK` o `ENTRADA/SALIDA`) y filas de bloque
   (`PAPELERIA`, `INV. LIMPIEZA`, …). Cada saldo se convierte en una entrada
   `CARGA INICIAL` para que el stock coincida con el archivo.
2. **`.json`** generado por *Exportar respaldo*, que restaura catálogo y
   movimientos completos.

Ambas rutas muestran una vista previa y permiten *reemplazar* o *fusionar* los
datos.

## Nota sobre el respaldo

`localStorage` es propio de cada navegador y equipo. Antes de limpiar el
navegador o cambiar de computadora, exporte un respaldo desde `#/datos`.
