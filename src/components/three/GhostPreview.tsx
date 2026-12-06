import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useScene } from '@/state/sceneStore'
import { magnitude } from '@/mathematics/vectorOperations'
import { fmt } from '@/mathematics/vectorValidation'
import { bridge } from './bridge'

/** Preview color per pending tool (matches the tool accent palette) */
const GHOST_COLORS: Record<string, string> = {
  vector: '#a78bfa',
  line: '#fbbf24',
  plane: '#f472b6',
}

/**
 * Live vector preview while drawing: a real arrow (shaft + head) from the
 * start pick to the current pointer position, with an i-j-k + magnitude
 * label. Updated imperatively every frame — no React re-renders.
 */
export function GhostPreview() {
  const pending = useScene((s) => s.pending)
  const groupRef = useRef<THREE.Group>(null)
  const divRef = useRef<HTMLDivElement>(null)
  const lastColor = useRef<string>('')

  const { shaft, head, mats } = useMemo(() => {
    const matShaft = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthTest: false })
    const matHead = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthTest: false })
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), matShaft)
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 12), matHead)
    shaft.renderOrder = 20
    head.renderOrder = 21
    shaft.visible = false
    head.visible = false
    return { shaft, head, mats: [matShaft, matHead] }
  }, [])

  // label starts hidden until a draw is in progress
  useEffect(() => {
    if (divRef.current) divRef.current.style.display = 'none'
  }, [])

  useEffect(() => {
    return () => {
      shaft.geometry.dispose()
      head.geometry.dispose()
      mats.forEach((m) => m.dispose())
    }
  }, [shaft, head, mats])

  const yAxis = useMemo(() => new THREE.Vector3(0, 1, 0), [])

  useFrame(() => {
    const p = pending
    const from = p ? bridge.ghostFrom : null
    const to = p ? bridge.hoverPoint : null
    const l = shaft
    const h = head
    if (!l || !h) return

    if (from && to && p) {
      const d: [number, number, number] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
      const len = magnitude(d)
      const color = GHOST_COLORS[p.kind === 'two' ? p.tool : 'plane'] ?? '#22d3ee'
      if (lastColor.current !== color) {
        lastColor.current = color
        mats[0].color.set(color)
        mats[1].color.set(color)
        if (divRef.current) {
          divRef.current.style.color = color
          divRef.current.style.borderColor = `${color}80`
        }
      }

      if (len > 0.12) {
        const dir = new THREE.Vector3(d[0] / len, d[1] / len, d[2] / len)
        const q = new THREE.Quaternion().setFromUnitVectors(yAxis, dir)
        // shaft: unit-height cylinder scaled along its axis
        l.visible = true
        l.quaternion.copy(q)
        l.scale.set(1, Math.max(0.01, len - 0.3), 1)
        l.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2)
        // head: fixed size, seated at the tip
        const headLen = 0.36
        h.visible = true
        h.quaternion.copy(q)
        h.scale.set(1, 1, 1)
        h.position.set(to[0] - dir.x * headLen * 0.5, to[1] - dir.y * headLen * 0.5, to[2] - dir.z * headLen * 0.5)
      } else {
        l.visible = false
        h.visible = false
      }

      if (groupRef.current) {
        groupRef.current.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.4, (from[2] + to[2]) / 2)
      }
      if (divRef.current) {
        divRef.current.style.display = ''
        divRef.current.textContent = `(${fmt(d[0])}, ${fmt(d[1])}, ${fmt(d[2])}) · |v| = ${fmt(magnitude(d))}`
      }
      if (groupRef.current) groupRef.current.visible = true
    } else {
      l.visible = false
      h.visible = false
      // hide the floating label too — otherwise stale text lingers after the draw ends
      if (groupRef.current) groupRef.current.visible = false
      if (divRef.current) divRef.current.style.display = 'none'
    }
  })

  return (
    <group>
      <primitive object={shaft} />
      <primitive object={head} />
      <group ref={groupRef}>
        <Html center zIndexRange={[45, 0]} style={{ pointerEvents: 'none' }}>
          <div
            ref={divRef}
            style={{
              pointerEvents: 'none',
              direction: 'ltr',
              background: 'color-mix(in srgb, var(--surface-solid) 88%, transparent)',
              color: '#a78bfa',
              border: '1px solid rgba(167,139,250,0.5)',
              borderRadius: 8,
              padding: '3px 9px',
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
            }}
          />
        </Html>
      </group>
    </group>
  )
}

/** Small markers at pending pick positions (React-rendered, infrequent) */
export function PendingMarkers() {
  const pending = useScene((s) => s.pending)
  const points = useScene((s) => s.points)
  const gridExtent = useScene((s) => s.gridExtent)
  const unit = gridExtent / 10

  if (!pending) return null
  const resolved =
    pending.kind === 'two'
      ? [resolveEndSafe(pending.from, points)]
      : pending.picks.map((p) => resolveEndSafe(p, points))
  const color = GHOST_COLORS[pending.kind === 'two' ? pending.tool : 'plane'] ?? '#22d3ee'

  return (
    <group>
      {resolved.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.09 * unit, 14, 14]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  )
}

function resolveEndSafe(
  ref: { kind: 'point'; id: string } | { kind: 'abs'; pos: [number, number, number] },
  points: Array<{ id: string; position: [number, number, number] }>,
): [number, number, number] {
  if (ref.kind === 'abs') return ref.pos
  const p = points.find((q) => q.id === ref.id)
  return p ? p.position : [0, 0, 0]
}
