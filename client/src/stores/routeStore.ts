import { create } from 'zustand'
import { FlightRoute, OptimizationRequest } from '@/types/route'

interface RouteState {
  currentRoute: FlightRoute | null
  optimizationRequest: OptimizationRequest | null
  isLoading: boolean
  error: string | null
  setCurrentRoute: (route: FlightRoute | null) => void
  setOptimizationRequest: (request: OptimizationRequest | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void
}

export const useRouteStore = create<RouteState>((set) => ({
  currentRoute: null,
  optimizationRequest: null,
  isLoading: false,
  error: null,
  setCurrentRoute: (route) => set({ currentRoute: route }),
  setOptimizationRequest: (request) => set({ optimizationRequest: request }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
})) 