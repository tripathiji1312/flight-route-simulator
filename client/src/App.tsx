import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Home from '@/pages/Home'
import Globe from '@/pages/Globe'
import RoutesPage from '@/pages/Routes'
import Settings from '@/pages/Settings'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import ProtectedRoute from '@/components/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="globe" element={<Globe />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="routes" element={
          <ProtectedRoute>
            <RoutesPage />
          </ProtectedRoute>
        } />
        <Route path="settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  )
}

export default App 