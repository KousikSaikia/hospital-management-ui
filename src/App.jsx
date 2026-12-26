import { Route, Routes, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

// Pages
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import PatientList from './pages/PatientList'
import PatientRegister from './pages/PatientRegister'
import PatientProfile from './pages/PatientProfile'
import DoctorList from './pages/DoctorList'
import Unauthorized from './pages/Unauthorized'

function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute requiredRole={null}>
            <Navbar />
            <Routes>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="patients" element={<PatientList />} />
              <Route path="patients/register" element={<PatientRegister />} />
              <Route path="patients/:id" element={<PatientProfile />} />
              <Route path="doctors" element={
                <ProtectedRoute requiredRole="ADMIN">
                  <DoctorList />
                </ProtectedRoute>
              } />
            </Routes>
          </ProtectedRoute>
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
