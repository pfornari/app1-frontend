import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Animales from './pages/Animales'
import Establecimientos from './pages/Establecimientos'
import Tambos from './pages/Tambos'
import Campos from './pages/Campos'
import Razas from './pages/Razas'
import Categorias from './pages/Categorias'
import Clientes from './pages/Clientes'
import Proveedores from './pages/Proveedores'
import Cajas from './pages/Cajas'
import Ventas from './pages/Ventas'
import Compras from './pages/Compras'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/animales" element={<Animales />} />
                    <Route path="/establecimientos" element={<Establecimientos />} />
                    <Route path="/tambos" element={<Tambos />} />
                    <Route path="/campos" element={<Campos />} />
                    <Route path="/razas" element={<Razas />} />
                    <Route path="/categorias" element={<Categorias />} />
                    <Route path="/clientes" element={<Clientes />} />
                    <Route path="/proveedores" element={<Proveedores />} />
                    <Route path="/cajas" element={<Cajas />} />
                    <Route path="/ventas" element={<Ventas />} />
                    <Route path="/compras" element={<Compras />} />
                  </Routes>
                </Layout>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App