'use client'

import { useCountries } from '@/lib/countries'

/** Native select with every country; native keeps it fast and accessible on phones. */
export function CountrySelect({
  id,
  value,
  onChange,
  className = '',
  required = false,
}: {
  id?: string
  value: string
  onChange: (name: string) => void
  className?: string
  required?: boolean
}) {
  const list = useCountries()
  return (
    <select id={id} value={value} required={required} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="" disabled>
        Choose your country
      </option>
      {/* Keep the chosen value selectable before the full list loads */}
      {value && !list.some((c) => c.name === value) && <option value={value}>{value}</option>}
      {list.map((c) => (
        <option key={c.code} value={c.name}>
          {c.name}
        </option>
      ))}
    </select>
  )
}
