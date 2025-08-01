import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Plane, Globe, Route, Zap } from 'lucide-react'

const Home = () => {
  const { isAuthenticated } = useAuthStore()

  const features = [
    {
      icon: Globe,
      title: '3D Globe Visualization',
      description: 'Interactive 3D globe with real-time flight path visualization using Three.js',
    },
    {
      icon: Route,
      title: 'Route Optimization',
      description: 'Advanced algorithms to find the most efficient flight paths with multiple constraints',
    },
    {
      icon: Zap,
      title: 'Real-time Updates',
      description: 'Live route updates and optimization based on weather and airspace conditions',
    },
    {
      icon: Plane,
      title: 'Flight Planning',
      description: 'Comprehensive flight planning tools with cost and fuel consumption analysis',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Optimize Your Flight Routes
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Advanced flight route optimization with 3D visualization, real-time weather data, 
          and intelligent pathfinding algorithms.
        </p>
        {!isAuthenticated ? (
          <div className="space-x-4">
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
            <Link to="/globe" className="btn-secondary">
              View Globe
            </Link>
          </div>
        ) : (
          <div className="space-x-4">
            <Link to="/routes" className="btn-primary">
              Plan Route
            </Link>
            <Link to="/globe" className="btn-secondary">
              View Globe
            </Link>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-12">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <div key={index} className="card text-center">
              <div className="flex justify-center mb-4">
                <Icon className="h-12 w-12 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* CTA Section */}
      <div className="bg-primary-50 rounded-lg p-8 text-center my-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to optimize your flights?
        </h2>
        <p className="text-gray-600 mb-6">
          Join thousands of pilots and flight planners who trust our platform for route optimization.
        </p>
        {!isAuthenticated ? (
          <Link to="/register" className="btn-primary">
            Start Free Trial
          </Link>
        ) : (
          <Link to="/routes" className="btn-primary">
            Plan Your Next Route
          </Link>
        )}
      </div>
    </div>
  )
}

export default Home 