import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import Login from './pages/Login'
import Produtos from './pages/Produtos'
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/produtos" element={<Produtos />} />
      </Route>

      <Route path="*" element={<Navigate to="/produtos" replace />} />
    </Routes>
  )
}
