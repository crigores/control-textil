import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { OrderList } from './pages/OrderList'
import { NewOrder } from './pages/NewOrder'
import { EditOrder } from './pages/EditOrder'
import { OrderDetail } from './pages/OrderDetail'

/**
 * Componente raíz de la aplicación.
 *
 * Estructura de rutas con React Router v6:
 * - Layout como ruta padre con <Outlet> para las rutas hijas
 * - Rutas anidadas para mantener la navegación organizada
 * - Ruta catch-all que redirige al dashboard
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/ordenes" element={<OrderList />} />
        <Route path="/ordenes/nueva" element={<NewOrder />} />
        <Route path="/ordenes/:id" element={<OrderDetail />} />
        <Route path="/ordenes/:id/editar" element={<EditOrder />} />
        {/* Ruta catch-all: redirige cualquier ruta desconocida al dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
