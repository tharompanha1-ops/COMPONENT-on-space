import { Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { detectWebGL } from '@/utils/webgl'
import { useTheme, THEME3D } from '@/localization/ThemeProvider'
import { useT } from '@/localization'
import { bridge } from './bridge'
import { AlertTriangle } from 'lucide-react'

/**
 * R3F canvas wrapper: WebGL detection, theme-aware background, damping orbit
 * controls, and bridge registration for the DOM-level pointer system.
 */
export function SceneCanvas({
  children,
  extent,
  controlsEnabled = true,
  cameraPosition,
}: {
  children: ReactNode
  extent: number
  controlsEnabled?: boolean
  cameraPosition?: [number, number, number]
}) {
  const { theme } = useTheme()
  const t = useT()
  const [webgl] = useState(() => detectWebGL())

  // Compute the initial camera once — re-renders (e.g. theme toggle) must not
  // reset the user's orbit position.
  const posRef = useRef<[number, number, number] | null>(null)
  if (posRef.current === null) {
    if (cameraPosition) {
      posRef.current = cameraPosition
    } else {
      const d = extent * 1.75
      // z-up iso view: x toward viewer (front), y lateral, z height
      posRef.current = [d * 0.72, d * 0.9, d * 0.6]
    }
  }
  const initialPos = posRef.current

  if (!webgl.ok) {
    return (
      <div className="acrylic flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl p-8 text-center">
        <AlertTriangle size={40} className="text-[var(--warn)]" />
        <h3 className="text-lg font-bold text-ink">{t('err.webglTitle')}</h3>
        <p className="max-w-md text-sm leading-relaxed text-dim">{t('err.webgl')}</p>
      </div>
    )
  }

  const c = THEME3D[theme]

  return (
    <Canvas
      className="d3-canvas"
      dpr={[1, 2]}
      camera={{ fov: 50, position: initialPos, near: 0.05, far: 1200, up: [0, 0, 1] }}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
      performance={{ min: 0.4 }}
      onCreated={({ gl: renderer, camera, scene }) => {
        scene.fog = new THREE.Fog('#eef2f9', 40, 320)
        camera.up.set(0, 0, 1) // z-up (textbook convention)
        renderer.toneMapping = THREE.ACESFilmicToneMapping
      }}
    >
      <color attach="background" args={[c.bg]} />
      <ambientLight intensity={theme === 'dark' ? 0.85 : 1.05} />
      <directionalLight position={[8, 12, 6]} intensity={theme === 'dark' ? 0.9 : 0.7} />
      <directionalLight position={[-6, 4, -8]} intensity={0.35} color="#8b5cf6" />
      <Suspense fallback={null}>{children}</Suspense>
      <OrbitControls
        makeDefault
        enabled={controlsEnabled}
        enableDamping
        dampingFactor={0.12}
        minDistance={1.5}
        maxDistance={160}
        target={[0, 0, 0]}
      />
      <BridgeRegistrar />
    </Canvas>
  )
}

/** Registers camera/raycaster/controls into the mutable bridge */
function BridgeRegistrar() {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)
  const controls = useThree((s) => s.controls)

  useEffect(() => {
    bridge.camera = camera
    bridge.raycaster = new THREE.Raycaster()
    bridge.dom = gl.domElement
    bridge.width = size.width
    bridge.height = size.height
    bridge.controls = (controls ?? null) as unknown as typeof bridge.controls
  }, [camera, gl, size, controls])

  useEffect(() => {
    const onResize = () => {
      const rect = gl.domElement.getBoundingClientRect()
      bridge.width = rect.width || size.width
      bridge.height = rect.height || size.height
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [gl, size])

  return null
}
