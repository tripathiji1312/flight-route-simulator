import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Plane, Search, Settings, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '@/utils/api'

interface Airport {
  id: string
  code: string
  name: string
  city: string
  country: string
  latitude: number
  longitude: number
  altitude: number
}

interface CreateRouteForm {
  originId: string
  destinationId: string
  aircraftId?: string
  constraints: {
    maxDistance?: number
    maxDuration?: number
    maxCost?: number
    avoidWeather?: boolean
    preferDirect?: boolean
  }
}

interface CreateRouteModalProps {
  isOpen: boolean
  onClose: () => void
  onRouteCreated: () => void
}

const CreateRouteModal = ({ isOpen, onClose, onRouteCreated }: CreateRouteModalProps) => {
  const [airports, setAirports] = useState<Airport[]>([])
  const [aircraft, setAircraft] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<CreateRouteForm>()

  const originId = watch('originId')
  const destinationId = watch('destinationId')

  useEffect(() => {
    if (isOpen) {
      fetchAirports()
      fetchAircraft()
    }
  }, [isOpen])

  const fetchAirports = async () => {
    try {
      const response = await api.get('/airports?limit=100')
      setAirports(response.data.data)
    } catch (error) {
      console.error('Failed to fetch airports:', error)
      toast.error('Failed to load airports')
    }
  }

  const fetchAircraft = async () => {
    try {
      const response = await api.get('/aircraft')
      setAircraft(response.data.data)
    } catch (error) {
      console.error('Failed to fetch aircraft:', error)
      toast.error('Failed to load aircraft')
    }
  }

  const filteredAirports = airports.filter(airport =>
    airport.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.country.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const onSubmit = async (data: CreateRouteForm) => {
    if (data.originId === data.destinationId) {
      toast.error('Origin and destination cannot be the same')
      return
    }

    setIsLoading(true)
    try {
      const response = await api.post('/routes', data)
      toast.success('Route created successfully!')
      reset()
      onRouteCreated()
      onClose()
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create route')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    setSearchTerm('')
    setShowAdvanced(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Plane className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Create New Route</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Airport Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Route Details</h3>
            
            {/* Origin Airport */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Origin Airport
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search airports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10 mb-2"
                />
              </div>
              <select
                {...register('originId', { required: 'Origin airport is required' })}
                className="input-field"
              >
                <option value="">Select origin airport</option>
                {filteredAirports.map((airport) => (
                  <option key={airport.id} value={airport.id}>
                    {airport.code} - {airport.name}, {airport.city}
                  </option>
                ))}
              </select>
              {errors.originId && (
                <p className="mt-1 text-sm text-red-600">{errors.originId.message}</p>
              )}
            </div>

            {/* Destination Airport */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination Airport
              </label>
              <select
                {...register('destinationId', { required: 'Destination airport is required' })}
                className="input-field"
              >
                <option value="">Select destination airport</option>
                {filteredAirports
                  .filter(airport => airport.id !== originId)
                  .map((airport) => (
                    <option key={airport.id} value={airport.id}>
                      {airport.code} - {airport.name}, {airport.city}
                    </option>
                  ))}
              </select>
              {errors.destinationId && (
                <p className="mt-1 text-sm text-red-600">{errors.destinationId.message}</p>
              )}
            </div>

            {/* Aircraft Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Aircraft (Optional)
              </label>
              <select
                {...register('aircraftId')}
                className="input-field"
              >
                <option value="">Select aircraft (auto-detect if not specified)</option>
                {aircraft.map((ac) => (
                  <option key={ac.id} value={ac.id}>
                    {ac.manufacturer} {ac.model}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              <Settings className="h-4 w-4" />
              <span>Advanced Options</span>
            </button>

            {showAdvanced && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Optimization Constraints</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Distance (km)
                    </label>
                    <input
                      type="number"
                      {...register('constraints.maxDistance', { min: 0 })}
                      className="input-field"
                      placeholder="No limit"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Duration (hours)
                    </label>
                    <input
                      type="number"
                      {...register('constraints.maxDuration', { min: 0 })}
                      className="input-field"
                      placeholder="No limit"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Max Cost ($)
                    </label>
                    <input
                      type="number"
                      {...register('constraints.maxCost', { min: 0 })}
                      className="input-field"
                      placeholder="No limit"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      {...register('constraints.avoidWeather')}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Avoid adverse weather</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      {...register('constraints.preferDirect')}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Prefer direct routes</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Route Preview */}
          {originId && destinationId && (
            <div className="bg-primary-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="h-4 w-4 text-primary-600" />
                <h4 className="text-sm font-medium text-primary-900">Route Preview</h4>
              </div>
              <div className="text-sm text-primary-800">
                {airports.find(a => a.id === originId)?.code} → {airports.find(a => a.id === destinationId)?.code}
              </div>
              <div className="text-xs text-primary-600 mt-1">
                Route will be optimized based on your constraints and preferences
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plane className="h-4 w-4" />
                  <span>Create Route</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateRouteModal 