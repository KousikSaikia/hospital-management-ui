import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, User, Shield, Mail, Building, Stethoscope } from 'lucide-react'

const Navbar = () => {
  const { user, logout, isAdmin, isDoctor } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!user) return null

  return (
    <nav className="bg-blue-800 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/dashboard" className="text-xl font-bold flex items-center gap-2">
          <Building className="w-6 h-6" />
          Hospital ERP
        </Link>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <p className="font-medium">{user.full_name}</p>
            <p className="text-xs opacity-75 capitalize">{user.role}</p>
          </div>
          <div className="flex items-center gap-3">
            <User className="w-5 h-5" />
            <Shield className="w-5 h-5" />
            <Mail className="w-5 h-5" />
            <Stethoscope className="w-5 h-5" />
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
