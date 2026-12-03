/** FootballDNA mark: two strands crossing inside a ball outline (the "DNA"
 *  in the name), plus the wordmark. The same mark is the favicon (app/icon.svg). */
export function LogoMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" fill="#c6ff3d" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="#070b14" strokeWidth="2.2" />
      <path d="M11 8.5c5.5 4 5.5 11 0 15M21 8.5c-5.5 4-5.5 11 0 15" fill="none" stroke="#070b14" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12.6 12h6.8M12.6 20h6.8" stroke="#070b14" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <span className="font-display-md text-[22px] leading-none tracking-wide text-on-background">
        Football<span className="text-primary-container">DNA</span>
      </span>
    </span>
  )
}
