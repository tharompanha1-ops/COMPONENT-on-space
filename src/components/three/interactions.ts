import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useScene } from '@/state/sceneStore'
import { toastError } from '@/state/toastStore'
import { round } from '@/mathematics/vectorValidation'
import { resolveEnd } from '@/mathematics/sceneMath'
import type { EndRef, PlaneId, Vec3 } from '@/types'
import { bridge } from './bridge'

const TAP_RADIUS = 10 // px movement tolerated for a "tap"
const TAP_MAX_MS = 450
const POINT_SNAP_PX = 22 // px radius for snapping to an existing point

const HOVER_TOOLS = new Set(['point', 'vector', 'line', 'plane'])

function planeFor(id: PlaneId, throughPoint?: Vec3): THREE.Plane {
  switch (id) {
    case 'xy':
      return new THREE.Plane(new THREE.Vector3(0, 0, 1), throughPoint ? -throughPoint[2] : 0)
    case 'xz':
      return new THREE.Plane(new THREE.Vector3(0, 1, 0), throughPoint ? -throughPoint[1] : 0)
    case 'yz':
      return new THREE.Plane(new THREE.Vector3(1, 0, 0), throughPoint ? -throughPoint[0] : 0)
  }
}

function snapVec(p: Vec3, snap: boolean, step: number): Vec3 {
  if (!snap) return [round(p[0], 2), round(p[1], 2), round(p[2], 2)]
  const s = step > 0 ? step : 1
  return [Math.round(p[0] / s) * s, Math.round(p[1] / s) * s, Math.round(p[2] / s) * s]
}

function handleErr(err: unknown): void {
  const msg = err instanceof Error ? err.message : ''
  if (msg.startsWith('limit:')) toastError('err.limit', { n: Number(msg.split(':')[1]) })
  else if (msg === 'samePoint') toastError('err.samePoint')
  else if (msg === 'collinear') toastError('err.collinear')
  else toastError('err.generic')
}

/** Begin dragging a point (called from the Move tool / point drag) */
export function beginPointDrag(id: string): void {
  bridge.dragId = id
  bridge.dragTarget = null
  if (bridge.controls) bridge.controls.enabled = false
  const st = useScene.getState()
  st.beginDrag(id)
  st.select(id)
}

/**
 * DOM-level pointer system mounted inside the Canvas.
 * Distinguishes taps from camera drags by movement + duration, so rotating
 * the camera never accidentally draws.
 */
export function PointerInteractions() {
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    const dom = gl.domElement

    const getNDC = (e: PointerEvent): THREE.Vector2 => {
      const rect = dom.getBoundingClientRect()
      return new THREE.Vector2(
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1,
      )
    }

    const raycastObjects = (e: PointerEvent): { id: string; type: string } | null => {
      const b = bridge
      if (!b.raycaster || !b.camera || !b.objectsRoot) return null
      b.raycaster.setFromCamera(getNDC(e), b.camera)
      const hits = b.raycaster.intersectObjects(b.objectsRoot.children, true)
      if (hits.length === 0) return null
      const st = useScene.getState()
      const unit = st.gridExtent / 10
      // Prefer points that are nearly as close as the first hit (planes are big and translucent)
      let firstDist = Infinity
      let fallback: { id: string; type: string } | null = null
      for (const h of hits) {
        let o: THREE.Object3D | null = h.object
        while (o && !o.userData?.objectId) o = o.parent
        if (!o?.userData?.objectId) continue
        const info = o.userData.objectId as { id: string; type: string }
        if (firstDist === Infinity) {
          firstDist = h.distance
          fallback = info
          if (info.type === 'point') return info
        } else if (info.type === 'point' && h.distance <= firstDist + 0.8 * unit) {
          return info
        } else {
          return fallback
        }
      }
      return fallback
    }

    const planePoint = (e: PointerEvent, throughPoint?: Vec3, planeOverride?: PlaneId): Vec3 | null => {
      const b = bridge
      const st = useScene.getState()
      if (!b.raycaster || !b.camera) return null
      b.raycaster.setFromCamera(getNDC(e), b.camera)
      const plane = planeFor(planeOverride ?? st.plane, throughPoint)
      const target = new THREE.Vector3()
      const hit = b.raycaster.ray.intersectPlane(plane, target)
      if (!hit) return null
      return snapVec([target.x, target.y, target.z], st.snap, st.snapStep)
    }

    const nearestPoint = (e: PointerEvent): string | null => {
      const st = useScene.getState()
      const b = bridge
      if (!b.camera || !b.dom) return null
      const rect = b.dom.getBoundingClientRect()
      let best: { id: string; d: number } | null = null
      const v = new THREE.Vector3()
      for (const p of st.points) {
        if (!p.visible) continue
        v.set(p.position[0], p.position[1], p.position[2]).project(b.camera)
        const sx = (v.x * 0.5 + 0.5) * rect.width + rect.left
        const sy = (-v.y * 0.5 + 0.5) * rect.height + rect.top
        const d = Math.hypot(sx - e.clientX, sy - e.clientY)
        if (d < POINT_SNAP_PX && (!best || d < best.d)) best = { id: p.id, d }
      }
      return best?.id ?? null
    }

    const endpointFromTap = (e: PointerEvent): EndRef | null => {
      const near = nearestPoint(e)
      if (near) return { kind: 'point', id: near }
      const p = planePoint(e)
      return p ? { kind: 'abs', pos: p } : null
    }

    const handleTap = (e: PointerEvent) => {
      const st = useScene.getState()
      const hit = raycastObjects(e)

      switch (st.tool) {
        case 'select': {
          st.select(hit?.id ?? null)
          break
        }
        case 'erase': {
          if (hit) st.removeObject(hit.id)
          break
        }
        case 'point': {
          const near = nearestPoint(e)
          if (near) {
            st.select(near)
            break
          }
          const p = planePoint(e)
          if (p) {
            try {
              const id = st.addPointAt(p)
              st.select(id)
            } catch (err) {
              handleErr(err)
            }
          }
          break
        }
        case 'vector':
        case 'line': {
          const ref = endpointFromTap(e)
          if (!ref) break
          const pending = st.pending
          if (!pending || pending.kind !== 'two' || pending.tool !== st.tool) {
            st.setPending({ kind: 'two', tool: st.tool, from: ref })
          } else {
            try {
              st.commitPair(st.tool, pending.from, ref)
            } catch (err) {
              handleErr(err)
            }
          }
          break
        }
        case 'plane': {
          const ref = endpointFromTap(e)
          if (!ref) break
          const pending = st.pending
          if (!pending || pending.kind !== 'plane') {
            st.setPending({ kind: 'plane', picks: [ref] })
          } else {
            const picks = [...pending.picks, ref]
            if (picks.length >= 3) {
              try {
                st.commitPlaneFromPicks(picks)
              } catch (err) {
                handleErr(err)
              }
            } else {
              st.setPending({ kind: 'plane', picks })
            }
          }
          break
        }
        case 'move':
          break
      }
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      bridge.tap = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false }
      const st = useScene.getState()
      if (st.tool === 'move') {
        const hit = raycastObjects(e)
        if (hit && hit.type === 'point') beginPointDrag(hit.id)
      }
    }

    const onMove = (e: PointerEvent) => {
      const st = useScene.getState()
      const tap = bridge.tap
      if (tap && (Math.abs(e.clientX - tap.x) > TAP_RADIUS || Math.abs(e.clientY - tap.y) > TAP_RADIUS)) {
        tap.moved = true
      }
      if (bridge.dragId) {
        const pt = st.points.find((p) => p.id === bridge.dragId)
        const anchor = pt ? pt.position : ([0, 0, 0] as Vec3)
        bridge.dragTarget = planePoint(e, anchor)
      } else if (HOVER_TOOLS.has(st.tool)) {
        const p = planePoint(e)
        bridge.hoverPoint = p
        const pending = st.pending
        if (pending) {
          if (pending.kind === 'two') bridge.ghostFrom = resolveEnd(pending.from, st.points)
          else if (pending.kind === 'plane' && pending.picks.length > 0)
            bridge.ghostFrom = resolveEnd(pending.picks[pending.picks.length - 1], st.points)
          else bridge.ghostFrom = null
        } else {
          bridge.ghostFrom = null
        }
      } else {
        bridge.hoverPoint = null
        bridge.ghostFrom = null
      }
    }

    const onUp = (e: PointerEvent) => {
      if (bridge.dragId) {
        bridge.dragId = null
        bridge.dragTarget = null
        if (bridge.controls) bridge.controls.enabled = true
        useScene.getState().endDrag()
        return
      }
      const tap = bridge.tap
      bridge.tap = null
      if (!tap || tap.moved || performance.now() - tap.t > TAP_MAX_MS) return
      handleTap(e)
    }

    const onLeave = () => {
      bridge.hoverPoint = null
      bridge.ghostFrom = null
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointerleave', onLeave)
    return () => {
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('pointermove', onMove)
      dom.removeEventListener('pointerup', onUp)
      dom.removeEventListener('pointerleave', onLeave)
    }
  }, [gl])

  return null
}

/** Applies bridge drag target to the store once per animation frame */
export function DragApplier() {
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const { dragId, dragTarget } = bridge
      if (dragId && dragTarget) {
        const st = useScene.getState()
        const cur = st.points.find((p) => p.id === dragId)
        if (
          cur &&
          (cur.position[0] !== dragTarget[0] ||
            cur.position[1] !== dragTarget[1] ||
            cur.position[2] !== dragTarget[2])
        ) {
          st.movePoint(dragId, dragTarget)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return null
}
