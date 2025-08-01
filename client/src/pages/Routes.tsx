import { useState } from 'react'
import { Plus, Search, Filter, Trash2, Eye } from 'lucide-react'
import { useRouteStore } from '@/stores/routeStore'
import CreateRouteModal from '@/components/CreateRouteModal'

const Routes = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { currentRoute, isLoading } = useRouteStore()

  // Mock data for demonstration
  const mockRoutes = [
    {
      id: '1',
      origin: { code: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York' },
      destination: { code: 'LHR', name: 'London Heathrow Airport', city: 'London' },
      distance: 5570,
      duration: 6.5,
      fuelConsumption: 16710,
      cost: 45000,
      createdAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      origin: { code: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles' },
      destination: { code: 'NRT', name: 'Narita International Airport', city: 'Tokyo' },
      distance: 8810,
      duration: 11.2,
      fuelConsumption: 26430,
      cost: 72000,
      createdAt: new Date('2024-01-10'),
    },
  ]

  const filteredRoutes = mockRoutes.filter(route =>
    route.origin.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    route.destination.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    route.origin.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    route.destination.city.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Flight Routes</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Route</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search routes by airport code or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button className="btn-secondary flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Routes List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Route
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Distance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fuel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cost
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRoutes.map((route) => (
                <tr key={route.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {route.origin.code} → {route.destination.code}
                      </div>
                      <div className="text-sm text-gray-500">
                        {route.origin.city} to {route.destination.city}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {route.distance.toLocaleString()} km
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {route.duration}h
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {route.fuelConsumption.toLocaleString()} kg
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${route.cost.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {route.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button className="text-primary-600 hover:text-primary-900">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRoutes.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              {searchTerm ? 'No routes found matching your search.' : 'No routes created yet.'}
            </div>
            {!searchTerm && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 btn-primary"
              >
                Create your first route
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create Route Modal */}
      <CreateRouteModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onRouteCreated={() => {
          // Refresh routes list
          console.log('Route created, refresh list')
        }}
      />
    </div>
  )
}

export default Routes 