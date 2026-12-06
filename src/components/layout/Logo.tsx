import { cn } from '@/utils/cn'

export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={cn('shrink-0', className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="logoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#101827" />
          <stop offset="100%" stopColor="#0a1220" />
        </linearGradient>
        <linearGradient id="logoStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#logoBg)" stroke="url(#logoStroke)" strokeOpacity="0.5" />
      <path d="M14 46 L36 22 L50 36" stroke="url(#logoStroke)" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="46" r="5.5" fill="#3b82f6" />
      <circle cx="36" cy="22" r="5.5" fill="#a78bfa" />
      <path d="M50 36 l-9.5 -2 l3.2 -7.5 z" fill="#22d3ee" />
    </svg>
  )
}
