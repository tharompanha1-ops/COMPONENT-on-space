import { useMemo } from 'react'
import * as THREE from 'three'

const textureCache = new Map<string, { texture: THREE.CanvasTexture; aspect: number }>()

function makeTexture(text: string, color: string, bold: boolean): { texture: THREE.CanvasTexture; aspect: number } {
  const key = `${text}|${color}|${bold}`
  const cached = textureCache.get(key)
  if (cached) return cached

  const fs = 48
  const pad = 10
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const font = `${bold ? '700' : '500'} ${fs}px Inter, 'Noto Sans Khmer', sans-serif`
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2
  canvas.width = Math.max(w, 8)
  canvas.height = fs + pad * 2
  const ctx2 = canvas.getContext('2d')!
  ctx2.font = font
  ctx2.fillStyle = color
  ctx2.textBaseline = 'middle'
  ctx2.fillText(text, pad, canvas.height / 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.minFilter = THREE.LinearFilter
  const result = { texture, aspect: canvas.width / canvas.height }
  textureCache.set(key, result)
  return result
}

/**
 * Lightweight text label as a sprite (no DOM, no external font fetching).
 * Used for axis tick numbers — cheap and always crisp.
 */
export function TextSprite({
  text,
  position,
  color = '#9fb3d4',
  height = 0.42,
  bold = false,
}: {
  text: string
  position: [number, number, number]
  color?: string
  height?: number
  bold?: boolean
}) {
  const { texture, aspect } = useMemo(() => makeTexture(text, color, bold), [text, color, bold])
  return (
    <sprite position={position} scale={[height * aspect, height, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} depthTest={false} />
    </sprite>
  )
}
