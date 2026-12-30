import { motion } from 'framer-motion'
import { useId } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

const R = 36
const C = 2 * Math.PI * R

export function ProgressRing({
  value,
  label,
  sublabel,
  color = 'var(--color-accent)',
  className,
}: {
  value: number
  label: string
  sublabel?: string
  color?: string
  className?: string
}) {
  const reduced = useReducedMotion()
  const gradId = useId()
  const clamped = Math.min(1, Math.max(0, value))
  const offset = C * (1 - clamped)

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <motion.svg
        width="88"
        height="88"
        viewBox="0 0 88 88"
        role="img"
        aria-label={`${label}${sublabel ? `: ${sublabel}` : ''}`}
        initial={reduced ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor={color} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r={R} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="8" />
        <motion.circle
          cx="44"
          cy="44"
          r={R}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="8"
          strokeLinecap="round"
          transform="rotate(-90 44 44)"
          strokeDasharray={C}
          initial={reduced ? { strokeDashoffset: offset } : { strokeDashoffset: C }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: reduced ? 0.01 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <text x="44" y="42" textAnchor="middle" className="fill-slate-100 text-[13px] font-semibold">
          {Math.round(clamped * 100)}%
        </text>
        <text x="44" y="54" textAnchor="middle" className="fill-slate-500 text-[9px] font-medium">
          {label}
        </text>
      </motion.svg>
      {sublabel ? <p className="max-w-[5.5rem] text-center text-[11px] leading-snug text-slate-400">{sublabel}</p> : null}
    </div>
  )
}

export function ProgressBar({
  value,
  label,
  detail,
  color = 'var(--color-accent)',
}: {
  value: number
  label: string
  detail?: string
  color?: string
}) {
  const reduced = useReducedMotion()
  const clamped = Math.min(1, Math.max(0, value))
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-slate-200">{label}</span>
        {detail ? <span className="text-xs text-slate-500">{detail}</span> : null}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800/90">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 65%, transparent))` }}
          initial={reduced ? { width: `${clamped * 100}%` } : { width: 0 }}
          animate={{ width: `${clamped * 100}%` }}
          transition={{ duration: reduced ? 0.01 : 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}