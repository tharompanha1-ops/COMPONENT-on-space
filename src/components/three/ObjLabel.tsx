import { Html } from '@react-three/drei'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/**
 * Floating HTML pill label anchored in 3D space.
 * Fixed screen-size (readable on mobile), pointer-transparent.
 */
export function ObjLabel({
  position,
  children,
  color,
  highlighted = false,
  small = false,
}: {
  position: [number, number, number]
  children: ReactNode
  color?: string
  highlighted?: boolean
  small?: boolean
}) {
  return (
    <Html
      position={position}
      center
      zIndexRange={[40, 0]}
      style={{ pointerEvents: 'none', userSelect: 'none' }}
    >
      <div
        className={cn(
          'whitespace-nowrap rounded-md border px-1.5 py-0.5 font-semibold leading-none tabular-nums shadow-sm backdrop-blur-md',
          small ? 'text-[9.5px]' : 'text-[10.5px]',
        )}
        style={{
          direction: 'ltr',
          color: color ?? 'var(--text)',
          background: 'color-mix(in srgb, var(--surface-solid) 80%, transparent)',
          borderColor: highlighted ? color : 'var(--border)',
          borderWidth: highlighted ? 1.5 : 1,
          boxShadow: highlighted && color ? `0 0 8px ${color}44` : undefined,
        }}
      >
        {children}
      </div>
    </Html>
  )
}
