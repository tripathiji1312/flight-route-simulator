import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Home, Globe, Route, Settings } from 'lucide-react'
import { cn } from '@/utils/cn'

const Sidebar = () => {
  const location = useLocation()
  const { isAuthenticated } = useAuthStore()

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: '3D Globe', href: '/globe', icon: Globe },
    { name: 'Routes', href: '/routes', icon: Route, requiresAuth: true },
    { name: 'Settings', href: '/settings', icon: Settings, requiresAuth: true },
  ]

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <div className="p-4">
        <nav className="space-y-2">
          {navigation.map((item) => {
            if (item.requiresAuth && !isAuthenticated) return null
            
            const Icon = item.icon
            const isActive = location.pathname === item.href
            
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default Sidebar 