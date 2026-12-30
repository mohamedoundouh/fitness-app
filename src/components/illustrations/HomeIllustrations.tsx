/** Offline SVG accents for dashboard and empty states (no external assets). */

export function MorningSunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden>
      <circle cx="32" cy="32" r="14" fill="currentColor" opacity="0.2" />
      <circle cx="32" cy="32" r="10" stroke="currentColor" strokeWidth="2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="32"
          y1="8"
          x2="32"
          y2="14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${deg} 32 32)`}
          opacity="0.7"
        />
      ))}
    </svg>
  )
}

export function DumbbellAccent({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 48" fill="none" aria-hidden>
      <rect x="4" y="18" width="10" height="12" rx="3" fill="currentColor" opacity="0.35" />
      <rect x="66" y="18" width="10" height="12" rx="3" fill="currentColor" opacity="0.35" />
      <rect x="14" y="22" width="52" height="4" rx="2" fill="currentColor" opacity="0.6" />
      <rect x="22" y="14" width="8" height="20" rx="2" fill="currentColor" opacity="0.25" />
      <rect x="50" y="14" width="8" height="20" rx="2" fill="currentColor" opacity="0.25" />
    </svg>
  )
}

export function NutritionBowlIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 72 56" fill="none" aria-hidden>
      <path
        d="M8 28c0-8 12-14 28-14s28 6 28 14v4H8v-4z"
        fill="currentColor"
        opacity="0.2"
      />
      <path
        d="M6 32h60v6c0 6-14 10-30 10S6 44 6 38v-6z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <ellipse cx="36" cy="20" rx="8" ry="4" fill="currentColor" opacity="0.45" />
      <ellipse cx="26" cy="24" rx="5" ry="3" fill="currentColor" opacity="0.35" />
      <ellipse cx="46" cy="23" rx="6" ry="3" fill="currentColor" opacity="0.35" />
    </svg>
  )
}

export function EmptyDashboardIllustration({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 100" fill="none" aria-hidden>
      <rect x="12" y="20" width="96" height="64" rx="12" stroke="currentColor" strokeWidth="2" opacity="0.35" />
      <path d="M24 44h40M24 56h28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
      <circle cx="88" cy="52" r="16" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <path
        d="M88 44v16M80 52h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  )
}

export function WaterDropIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 40" fill="none" aria-hidden>
      <path
        d="M16 4c6 10 12 16 12 22a12 12 0 1 1-24 0c0-6 6-12 12-22z"
        fill="currentColor"
        opacity="0.25"
      />
      <path
        d="M16 6c5 8 10 14 10 19a10 10 0 1 1-20 0c0-5 5-11 10-19z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}