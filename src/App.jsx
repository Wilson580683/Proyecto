import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppHeader from './components/AppHeader.jsx'
import NoticeToast from './components/NoticeToast.jsx'
import { InventoryProvider } from './context/InventoryContext.jsx'
import DataBackup from './views/DataBackup.jsx'
import EntryReport from './views/EntryReport.jsx'
import ExitReport from './views/ExitReport.jsx'
import Home from './views/Home.jsx'
import Operative from './views/Operative.jsx'
import StockReport from './views/StockReport.jsx'

export default function App() {
  return (
    <InventoryProvider>
      <HashRouter>
        <div className="flex min-h-screen flex-col">
          <AppHeader />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/operativa" element={<Operative />} />
              <Route path="/reportes/stock" element={<StockReport />} />
              <Route path="/reportes/entradas" element={<EntryReport />} />
              <Route path="/reportes/salidas" element={<ExitReport />} />
              <Route path="/datos" element={<DataBackup />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="app-chrome border-t border-line bg-white/70 py-4 text-center text-[11px] text-slate-400">
            Departamento de Almacén · Universidad Politécnica Territorial de
            Valencia — Sistema de Gestión de Inventario de Materiales.
          </footer>
          <NoticeToast />
        </div>
      </HashRouter>
    </InventoryProvider>
  )
}
