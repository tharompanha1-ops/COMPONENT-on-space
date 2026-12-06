import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import { useScene } from '@/state/sceneStore'
import { objectCenter } from '@/mathematics/sceneMath'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type ControlsLike = { target: THREE.Vector3; update: () => void } | null

function presetPositions(extent: number): Record<string, [number, number, number]> {
  const d = extent * 2.1
  // z-up: front = from +x (sees YZ) · top = from +z (sees XY) · side = from +y (sees XZ)
  return {
    iso: [d * 0.72, d * 0.9, d * 0.62],
    front: [d, 0.001, 0.001],
    top: [0.001, 0.001, d],
    side: [0.001, d, 0.001],
    reset: [d * 0.72, d * 0.9, d * 0.62],
  }
}

/** Smooth camera transitions for view presets and object focus */
export function CameraRig({ extent }: { extent: number }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as ControlsLike
  const camReq = useScene((s) => s.camReq)
  const focusReq = useScene((s) => s.focusReq)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!camReq || !controls) return
    const pos = presetPositions(extent)[camReq.preset] ?? presetPositions(extent).iso
    if (reduced) {
      camera.position.set(pos[0], pos[1], pos[2])
      controls.target.set(0, 0, 0)
      controls.update()
      return
    }
    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)
    gsap.to(camera.position, { x: pos[0], y: pos[1], z: pos[2], duration: 0.75, ease: 'power3.out' })
    gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.75, ease: 'power3.out', onUpdate: () => controls.update() })
  }, [camReq, camera, controls, extent, reduced])

  useEffect(() => {
    if (!focusReq || !controls) return
    const st = useScene.getState()
    const obj = [...st.points, ...st.vectors, ...st.lines, ...st.planes].find((o) => o.id === focusReq.id)
    if (!obj) return
    const center = objectCenter(obj, st.points)
    const d = extent * 1.1
    const targetPos: [number, number, number] = [center[0] + d * 0.72, center[1] + d * 0.6, center[2] + d * 0.9]
    if (reduced) {
      camera.position.set(targetPos[0], targetPos[1], targetPos[2])
      controls.target.set(center[0], center[1], center[2])
      controls.update()
      return
    }
    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)
    gsap.to(camera.position, { x: targetPos[0], y: targetPos[1], z: targetPos[2], duration: 0.75, ease: 'power3.out' })
    gsap.to(controls.target, {
      x: center[0],
      y: center[1],
      z: center[2],
      duration: 0.75,
      ease: 'power3.out',
      onUpdate: () => controls.update(),
    })
  }, [focusReq, camera, controls, extent, reduced])

  return null
}
