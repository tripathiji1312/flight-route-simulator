import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const Globe = () => {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)

  useEffect(() => {
    if (!mountRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 3
    cameraRef.current = camera

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x000011)
    mountRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Create Earth
    const earthGeometry = new THREE.SphereGeometry(1, 64, 64)
    const earthMaterial = new THREE.MeshPhongMaterial({
      color: 0x2233ff,
      transparent: true,
      opacity: 0.8,
    })
    const earth = new THREE.Mesh(earthGeometry, earthMaterial)
    scene.add(earth)

    // Add atmosphere
    const atmosphereGeometry = new THREE.SphereGeometry(1.1, 64, 64)
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x87ceeb,
      transparent: true,
      opacity: 0.1,
    })
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial)
    scene.add(atmosphere)

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 3, 5)
    scene.add(directionalLight)

    // Add some sample flight paths
    const createFlightPath = (startLat: number, startLon: number, endLat: number, endLon: number) => {
      const points = []
      const steps = 50
      
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const lat = startLat + (endLat - startLat) * t
        const lon = startLon + (endLon - startLon) * t
        
        // Convert to 3D coordinates
        const phi = (90 - lat) * (Math.PI / 180)
        const theta = (lon + 180) * (Math.PI / 180)
        
        const x = -(1.2 * Math.sin(phi) * Math.cos(theta))
        const z = (1.2 * Math.sin(phi) * Math.sin(theta))
        const y = (1.2 * Math.cos(phi))
        
        points.push(new THREE.Vector3(x, y, z))
      }
      
      const geometry = new THREE.BufferGeometry().setFromPoints(points)
      const material = new THREE.LineBasicMaterial({ color: 0xff4444, linewidth: 2 })
      const line = new THREE.Line(geometry, material)
      scene.add(line)
    }

    // Add sample routes
    createFlightPath(40.7128, -74.0060, 51.5074, -0.1278) // NYC to London
    createFlightPath(35.6762, 139.6503, 40.7128, -74.0060) // Tokyo to NYC
    createFlightPath(-33.8688, 151.2093, 51.5074, -0.1278) // Sydney to London

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)
      
      // Rotate Earth
      earth.rotation.y += 0.005
      atmosphere.rotation.y += 0.005
      
      renderer.render(scene, camera)
    }
    animate()

    // Handle window resize
    const handleResize = () => {
      if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }
    }
    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div className="h-screen">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-white bg-opacity-90 rounded-lg p-4 shadow-lg">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">3D Globe</h2>
        <p className="text-sm text-gray-600">
          Interactive 3D visualization of flight routes
        </p>
      </div>
    </div>
  )
}

export default Globe 