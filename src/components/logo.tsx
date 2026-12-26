type LogoProps = {
  inverted?: boolean
  className?: string
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={["logo-mark", className].filter(Boolean).join(" ")}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="20" cy="20" r="17.25" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d="M20 3.5 23.6 16.4 36.5 20 23.6 23.6 20 36.5 16.4 23.6 3.5 20 16.4 16.4Z" fill="currentColor" />
      <path d="M20 3.5 23.6 16.4 20 20Z" fill="var(--coral)" />
    </svg>
  )
}

export function Logo({ inverted = false, className }: LogoProps) {
  return (
    <span className={["logo", inverted ? "logo--inverted" : "", className].filter(Boolean).join(" ")}>
      <LogoMark />
      <span className="logo__word">
        pusula<span className="logo__dot">.</span>
      </span>
    </span>
  )
}
