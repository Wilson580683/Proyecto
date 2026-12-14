import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useInventory } from '../context/InventoryContext.jsx'

const STYLES = {
  success: {
    wrap: 'border-emerald-200 bg-white text-emerald-800',
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
  },
  error: {
    wrap: 'border-red-200 bg-white text-red-700',
    icon: <AlertTriangle className="h-5 w-5 text-red-600" />,
  },
  info: {
    wrap: 'border-azul/30 bg-white text-azul-dark',
    icon: <Info className="h-5 w-5 text-azul" />,
  },
}

export default function NoticeToast() {
  const { notice, dismissNotice } = useInventory()
  if (!notice) return null

  const style = STYLES[notice.tone] ?? STYLES.info

  return (
    <div className="app-chrome fixed inset-x-4 bottom-4 z-50 flex justify-end sm:inset-x-auto sm:right-6 sm:bottom-6">
      <div
        className={`flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${style.wrap}`}
        role="status"
      >
        {style.icon}
        <p className="flex-1 text-sm font-medium leading-snug">{notice.message}</p>
        <button
          type="button"
          onClick={dismissNotice}
          className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Cerrar aviso"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
