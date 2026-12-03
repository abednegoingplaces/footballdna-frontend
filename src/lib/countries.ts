'use client'

import { useEffect, useState } from 'react'

// Every country (ISO 3166-1 alpha-2), named in English by the browser's own
// Intl data, so no country list has to be maintained by hand.

const CODES =
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MQ MR MS MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NZ OM PA PE PF PG PH PK PL PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS XK YE YT ZA ZM ZW'.split(
    ' ',
  )

export interface Country {
  code: string
  name: string
}

let cache: Country[] | null = null

export function countries(): Country[] {
  if (cache) return cache
  const names = new Intl.DisplayNames(['en'], { type: 'region' })
  cache = CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )
  return cache
}

/** Best guess at the visitor's country from the browser (e.g. en-KE -> Kenya). */
export function guessCountry(): string {
  if (typeof navigator === 'undefined') return ''
  for (const lang of navigator.languages ?? [navigator.language]) {
    const region = lang.split('-')[1]?.toUpperCase()
    const hit = region && countries().find((c) => c.code === region)
    if (hit) return hit.name
  }
  return ''
}

/**
 * Country list for rendering. Empty on the server and the first client render,
 * then filled in: server and browser Intl data name some countries differently,
 * so rendering the list on the server would cause a hydration mismatch.
 */
export function useCountries(): Country[] {
  const [list, setList] = useState<Country[]>([])
  useEffect(() => setList(countries()), [])
  return list
}
