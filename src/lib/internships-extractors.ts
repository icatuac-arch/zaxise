/**
 * Extraction utilities for internship posting chips.
 * Days 14-17: Duration, Housing/Relocation, Skills, Majors.
 *
 * All extractors work on description + requirements text from the full feed.
 * Precision over recall: a missing chip is honest, a wrong chip is not.
 */

// ─── Duration extraction (Day 14) ──────────────────────────────────────

export interface DurationChip {
  label: string            // e.g. "12 weeks" or "10–12 weeks"
  sourceSentence: string   // the sentence it was found in
}

/**
 * Extract internship duration from description + requirements text.
 * Returns chips for durations in the 4–30 week range.
 * Matches ranges first (e.g. "10-12 week") to avoid partial reads.
 */
export function extractDuration(description: string, requirements: string): DurationChip[] {
  const text = `${description || ''} ${requirements || ''}`.trim()
  if (!text) return []

  // Split into sentences for source attribution
  const sentences = splitSentences(text)

  const chips: DurationChip[] = []
  const foundValues = new Set<string>()

  for (const sentence of sentences) {
    // Range pattern: "10-12 week(s)" or "10–12 week(s)" or "10 to 12 week(s)"
    const rangeMatches = sentence.matchAll(
      /\b(\d{1,2})\s*[-–]\s*(\d{1,2})\s*[-–]?\s*week(?:s)?\b/gi
    )
    for (const m of rangeMatches) {
      const low = parseInt(m[1], 10)
      const high = parseInt(m[2], 10)
      if (low >= 4 && high <= 30 && low < high) {
        const label = `${low}–${high} weeks`
        if (!foundValues.has(label)) {
          foundValues.add(label)
          chips.push({ label, sourceSentence: sentence.trim() })
        }
      }
    }

    // "N to M week(s)" pattern
    const toRangeMatches = sentence.matchAll(
      /\b(\d{1,2})\s+to\s+(\d{1,2})\s*[-–]?\s*week(?:s)?\b/gi
    )
    for (const m of toRangeMatches) {
      const low = parseInt(m[1], 10)
      const high = parseInt(m[2], 10)
      if (low >= 4 && high <= 30 && low < high) {
        const label = `${low}–${high} weeks`
        if (!foundValues.has(label)) {
          foundValues.add(label)
          chips.push({ label, sourceSentence: sentence.trim() })
        }
      }
    }

    // Single value: "N-week" or "N week(s)" — but NOT if already matched a range
    const singleMatches = sentence.matchAll(
      /\b(\d{1,2})\s*[-–]?\s*week(?:s)?\b/gi
    )
    for (const m of singleMatches) {
      const n = parseInt(m[1], 10)
      if (n < 4 || n > 30) continue

      // Check this isn't part of a range we already matched
      const matchStart = m.index!
      const before = sentence.slice(Math.max(0, matchStart - 5), matchStart)
      // If preceded by a digit + dash/space, skip (it's the second half of a range)
      if (/\d\s*[-–]\s*$/.test(before)) continue
      // If followed by dash + digit, skip (it's the first half of a range)
      const after = sentence.slice(matchStart + m[0].length, matchStart + m[0].length + 5)
      if (/^\s*[-–]\s*\d/.test(after)) continue

      // Reject context that isn't internship duration
      const lowerSentence = sentence.toLowerCase()
      if (
        lowerSentence.includes('within ' + n + ' week') ||
        lowerSentence.includes('first ' + n + ' week') ||
        lowerSentence.includes('last ' + n + ' week') ||
        lowerSentence.includes('every ' + n + ' week') ||
        lowerSentence.includes('past ' + n + ' week')
      ) continue

      const label = `${n} weeks`
      if (!foundValues.has(label)) {
        foundValues.add(label)
        chips.push({ label, sourceSentence: sentence.trim() })
      }
    }
  }

  return chips
}

// ─── Housing & Relocation extraction (Day 15) ─────────────────────────

export interface HousingChip {
  type: 'housing' | 'relocation'
  label: string            // "Housing help" or "Relocation help"
  sourceSentence: string
}

/**
 * Extract housing/relocation benefit offers.
 * Hard rejects: negations and candidate-requirement phrasing.
 * Only chips on explicit benefit phrasing.
 */
export function extractHousingRelocation(description: string, requirements: string): HousingChip[] {
  const text = `${description || ''} ${requirements || ''}`.trim()
  if (!text) return []

  const sentences = splitSentences(text)
  const chips: HousingChip[] = []
  let hasHousing = false
  let hasRelocation = false
  let housingSentence = ''
  let relocationSentence = ''

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase()

    // Hard reject: negations
    if (
      /\bno\s+(housing|relocation)\b/i.test(sentence) ||
      /\b(housing|relocation)\s+not\s+provided\b/i.test(sentence) ||
      /\bdoes\s+not\s+(provide|offer)\b.*\b(housing|relocation)\b/i.test(sentence) ||
      /\bno\s+relocation\s+(assistance|or\s+living\s+stipend)\b/i.test(sentence)
    ) continue

    // Hard reject: candidate-requirement phrasing
    if (
      /\b(willing|able|comfortable|interested)\s+(to|and\s+able\s+to)\s+relocate\b/i.test(sentence) ||
      /\brelocate\s+to\s+[A-Z]/i.test(sentence) ||
      /\b(travel|relocation)\s+(expected|required)\b/i.test(sentence) ||
      /\bmust\s+(be\s+)?(willing|able)\s+to\s+relocate\b/i.test(sentence)
    ) continue

    // False friends
    if (/\bseniors?\s+housing\b/i.test(sentence)) continue

    // Benefit phrasing patterns
    const benefitPattern = /\b(provided|assistance|support|stipend|subsidized|free|furnished|offered|available|included|reimbursement|allowance)\b/i

    if (!benefitPattern.test(lower)) continue

    // Check for housing keywords
    if (/\bhousing\b/i.test(sentence) && !hasHousing) {
      hasHousing = true
      housingSentence = sentence.trim()
    }

    // Check for relocation keywords
    if (/\brelocation\b/i.test(sentence) && !hasRelocation) {
      hasRelocation = true
      relocationSentence = sentence.trim()
    }

    // Stipend alone (living/housing stipend)
    if (/\b(living|housing)\s+stipend\b/i.test(sentence) && !hasHousing) {
      hasHousing = true
      housingSentence = sentence.trim()
    }
  }

  if (hasHousing) chips.push({ type: 'housing', label: 'Housing help', sourceSentence: housingSentence })
  if (hasRelocation) chips.push({ type: 'relocation', label: 'Relocation help', sourceSentence: relocationSentence })

  return chips
}

// ─── Skills extraction (Day 16) ───────────────────────────────────────

export interface SkillChip {
  skill: string            // canonical label
  preferred: boolean       // true if "preferred"/"a plus"/"nice to have"
  sourceSentence: string
}

// Dictionary: canonical label → aliases and matching rules
const SKILLS_DICTIONARY: { canonical: string; patterns: RegExp[] }[] = [
  { canonical: 'Python', patterns: [/\bPython\b/] },
  { canonical: 'Excel', patterns: [/\bExcel\b/, /\bMicrosoft\s+Excel\b/i, /\bMS\s+Excel\b/i] },
  { canonical: 'SQL', patterns: [/\bSQL\b/] },
  { canonical: 'C++', patterns: [/\bC\+\+\b/] },
  { canonical: 'CAD', patterns: [/\bCAD\b/] },
  { canonical: 'Java', patterns: [/\bJava\b(?!\s*[Ss]cript)/] },
  { canonical: 'Machine Learning', patterns: [/\b[Mm]achine\s+[Ll]earning\b/, /\bmachine-learning\b/i] },
  { canonical: 'Power BI', patterns: [/\bPower\s*BI\b/i, /\bPowerBI\b/i] },
  { canonical: 'JavaScript', patterns: [/\bJavaScript\b/i] },
  { canonical: 'Linux', patterns: [/\bLinux\b/] },
  { canonical: 'Git', patterns: [/\bGit\b(?!\s*[Hh]ub)/] },
  { canonical: 'Azure', patterns: [/\bAzure\b/] },
  { canonical: 'SolidWorks', patterns: [/\bSolidWorks\b/i, /\bSolid\s+Works\b/i] },
  { canonical: 'AWS', patterns: [/\bAWS\b/] },
  { canonical: 'PyTorch', patterns: [/\bPyTorch\b/i] },
  { canonical: 'AutoCAD', patterns: [/\bAutoCAD\b/i, /\bAuto\s+CAD\b/i] },
  { canonical: 'Financial Modeling', patterns: [/\b[Ff]inancial\s+[Mm]odeling\b/] },
  { canonical: 'C#', patterns: [/\bC#\b/] },
  { canonical: 'Tableau', patterns: [/\bTableau\b/] },
  { canonical: 'TensorFlow', patterns: [/\bTensorFlow\b/i] },
  { canonical: 'React', patterns: [/\bReact\b(?!\s*(to|ing|ed|ion))/] },
  { canonical: 'MATLAB', patterns: [/\bMATLAB\b/i] },
  { canonical: 'Figma', patterns: [/\bFigma\b/] },
  { canonical: 'TypeScript', patterns: [/\bTypeScript\b/i] },
  { canonical: 'Kubernetes', patterns: [/\bKubernetes\b/i] },
  { canonical: 'Docker', patterns: [/\bDocker\b/] },
]

function isPreferredContext(sentence: string, matchIndex: number, matchLength: number): boolean {
  // Check ~40 chars after the match
  const afterStart = matchIndex + matchLength
  const afterText = sentence.slice(afterStart, afterStart + 40)
  // Check ~40 chars before the match
  const beforeText = sentence.slice(Math.max(0, matchIndex - 40), matchIndex)

  // But don't cross parenthesis boundaries
  const afterHasParen = afterText.includes('(') || afterText.includes(')')
  const beforeHasParen = beforeText.includes('(') || beforeText.includes(')')

  if (!afterHasParen) {
    if (/\b(preferred|a\s+plus|nice\s+to\s+have|bonus)\b/i.test(afterText)) return true
  }
  if (!beforeHasParen) {
    if (/\bpreferred\b/i.test(beforeText)) return true
  }

  return false
}

/**
 * Extract skills from description + requirements using whole-token matching.
 * Returns one chip per skill per posting.
 */
export function extractSkills(description: string, requirements: string): SkillChip[] {
  const text = `${description || ''} ${requirements || ''}`.trim()
  if (!text) return []

  const sentences = splitSentences(text)
  const chips: SkillChip[] = []
  const foundSkills = new Set<string>()

  for (const sentence of sentences) {
    for (const entry of SKILLS_DICTIONARY) {
      if (foundSkills.has(entry.canonical)) continue

      for (const pattern of entry.patterns) {
        const match = pattern.exec(sentence)
        if (match) {
          // Check "excellent" false friend for Excel
          if (entry.canonical === 'Excel') {
            const beforeChar = match.index > 0 ? sentence[match.index - 1] : ' '
            // "excellent" contains "Excel" but we match \bExcel\b which needs word boundary
            // The regex already handles this with \b, but let's double-check
            const fullWord = sentence.slice(Math.max(0, match.index - 5), match.index + match[0].length + 5)
            if (/excellent/i.test(fullWord)) continue
          }

          const preferred = isPreferredContext(sentence, match.index, match[0].length)
          foundSkills.add(entry.canonical)
          chips.push({
            skill: entry.canonical,
            preferred,
            sourceSentence: sentence.trim(),
          })
          break // found this skill, move to next
        }
      }
    }
  }

  // Sort by dictionary order (board-frequency order)
  const dictOrder = SKILLS_DICTIONARY.map(s => s.canonical)
  chips.sort((a, b) => dictOrder.indexOf(a.skill) - dictOrder.indexOf(b.skill))

  return chips
}

// ─── Majors extraction (Day 17) ───────────────────────────────────────

export interface MajorChip {
  major: string              // canonical label
  sourceSentence: string
}

export interface MajorsResult {
  majors: MajorChip[]
  allMajors: boolean         // true if "all majors welcome" found
  allMajorsSentence: string  // the sentence containing "all majors"
  orRelatedField: boolean    // true if any major sentence says "or related field"
  preferred: boolean         // true if any major sentence says preferred/desired
}

// Trigger phrases that identify a "major sentence"
const MAJOR_TRIGGERS = /\b(major(?:s|ing)?|degree\s+in|pursuing\s+(?:a\s+)?(?:bachelor|master|degree|B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?)?\s*(?:in|of)|enrolled\s+(?:in\s+)?(?:a\s+)?(?:program\s+)?in|studying\s+(?:in|towards)|program\s+in)\b/i

// Major dictionary: canonical label → aliases
const MAJORS_DICTIONARY: { canonical: string; patterns: RegExp[] }[] = [
  { canonical: 'Computer Science', patterns: [/\b[Cc]omputer\s+[Ss]cience\b/] },
  { canonical: 'Finance', patterns: [/\b[Ff]inance\b/] },
  { canonical: 'Information Systems / MIS', patterns: [/\b[Ii]nformation\s+[Ss]ystems\b/, /\bMIS\b/] },
  { canonical: 'Data Science', patterns: [/\b[Dd]ata\s+[Ss]cience\b/] },
  { canonical: 'Electrical Engineering', patterns: [/\b[Ee]lectrical\s+[Ee]ngineering\b/] },
  { canonical: 'Computer Engineering', patterns: [/\b[Cc]omputer\s+[Ee]ngineering\b/] },
  { canonical: 'Economics', patterns: [/\b[Ee]conomics\b/] },
  { canonical: 'Mathematics', patterns: [/\b[Mm]athematics\b/, /\b[Mm]ath\b(?!\s*[a-z])/] },
  { canonical: 'Accounting', patterns: [/\b[Aa]ccounting\b/] },
  { canonical: 'Data Analytics', patterns: [/\b[Dd]ata\s+[Aa]nalytics\b/, /\b[Bb]usiness\s+[Aa]nalytics\b/] },
  { canonical: 'Marketing', patterns: [/\b[Mm]arketing\b/] },
  { canonical: 'Software Engineering', patterns: [/\b[Ss]oftware\s+[Ee]ngineering\b/] },
  { canonical: 'Statistics', patterns: [/\b[Ss]tatistics\b/] },
  { canonical: 'Supply Chain', patterns: [/\b[Ss]upply\s+[Cc]hain(?:\s+[Mm]anagement)?\b/] },
  { canonical: 'Physics', patterns: [/\b[Pp]hysics\b/] },
  { canonical: 'Mechanical Engineering', patterns: [/\b[Mm]echanical\s+[Ee]ngineering\b/] },
  { canonical: 'Industrial Engineering', patterns: [/\b[Ii]ndustrial\s+[Ee]ngineering\b/] },
  { canonical: 'Communications', patterns: [/\b[Cc]ommunication(?:s)?\b(?!\s+skills)/] },
  { canonical: 'Chemical Engineering', patterns: [/\b[Cc]hemical\s+[Ee]ngineering\b/] },
  { canonical: 'Business Administration', patterns: [/\b[Bb]usiness\s+[Aa]dministration\b/] },
  { canonical: 'Cybersecurity', patterns: [/\b[Cc]yber\s*[Ss]ecurity\b/] },
  { canonical: 'Chemistry', patterns: [/\b[Cc]hemistry\b/] },
  { canonical: 'Materials Science', patterns: [/\b[Mm]aterial(?:s)?\s+[Ss]cience\b/] },
  { canonical: 'Information Technology', patterns: [/\b[Ii]nformation\s+[Tt]echnology\b/] },
  { canonical: 'Aerospace Engineering', patterns: [/\b[Aa]erospace(?:\s+[Ee]ngineering)?\b/] },
  { canonical: 'Human Resources', patterns: [/\b[Hh]uman\s+[Rr]esources\b/] },
  { canonical: 'Operations Management', patterns: [/\b[Oo]perations\s+[Mm]anagement\b/] },
  { canonical: 'Biomedical Engineering', patterns: [/\b[Bb]iomedical(?:\s+[Ee]ngineering)?\b/] },
  { canonical: 'Psychology', patterns: [/\b[Pp]sychology\b/] },
  { canonical: 'Civil Engineering', patterns: [/\b[Cc]ivil\s+[Ee]ngineering\b/] },
  { canonical: 'Actuarial Science', patterns: [/\b[Aa]ctuarial\s+[Ss]cience\b/] },
  { canonical: 'Liberal Arts', patterns: [/\b[Ll]iberal\s+[Aa]rts\b/] },
  { canonical: 'Manufacturing Engineering', patterns: [/\b[Mm]anufacturing\s+[Ee]ngineering\b/] },
  { canonical: 'Public Health', patterns: [/\b[Pp]ublic\s+[Hh]ealth\b/] },
  { canonical: 'Journalism', patterns: [/\b[Jj]ournalism\b/] },
]

/**
 * Extract majors from "major sentences" only (sentences containing a trigger phrase).
 * Returns the list of majors, plus flags for "all majors", "or related field", and "preferred".
 */
export function extractMajors(description: string, requirements: string): MajorsResult {
  const text = `${description || ''} ${requirements || ''}`.trim()
  const empty: MajorsResult = { majors: [], allMajors: false, allMajorsSentence: '', orRelatedField: false, preferred: false }
  if (!text) return empty

  const sentences = splitSentences(text)
  const foundMajors = new Set<string>()
  const chips: MajorChip[] = []
  let allMajors = false
  let allMajorsSentence = ''
  let orRelatedField = false
  let preferred = false

  // Reject false friend: "major GPA", "major initiatives", "major projects"
  const falseFriendPattern = /\bmajor\s+(GPA|initiatives?|projects?|impact|role|responsibilities|contribution)\b/i

  for (const sentence of sentences) {
    // Check if this is a major sentence (has trigger phrase)
    if (!MAJOR_TRIGGERS.test(sentence)) continue

    // Reject false friends
    if (falseFriendPattern.test(sentence)) continue

    // Check for "all majors welcome"
    if (/\b(all\s+(?:degree\s+)?majors?\s+(?:welcome|accepted|considered)|any\s+major|open\s+to\s+all\s+majors?)\b/i.test(sentence)) {
      allMajors = true
      allMajorsSentence = sentence.trim()
    }

    // Check for "or related field" qualifier
    if (/\b(related|similar|comparable)\s+(field|major|discipline|degree)\b/i.test(sentence)) {
      orRelatedField = true
    }

    // Check for "preferred"
    if (/\b(preferred|desired)\b/i.test(sentence)) {
      preferred = true
    }

    // Extract specific majors
    for (const entry of MAJORS_DICTIONARY) {
      if (foundMajors.has(entry.canonical)) continue

      for (const pattern of entry.patterns) {
        if (pattern.test(sentence)) {
          // For "Communications", reject "communication skills"
          if (entry.canonical === 'Communications') {
            if (/\bcommunication(?:s)?\s+skills\b/i.test(sentence)) continue
          }

          foundMajors.add(entry.canonical)
          chips.push({ major: entry.canonical, sourceSentence: sentence.trim() })
          break
        }
      }
    }
  }

  // Sort by dictionary order (board-frequency order)
  const dictOrder = MAJORS_DICTIONARY.map(m => m.canonical)
  chips.sort((a, b) => dictOrder.indexOf(a.major) - dictOrder.indexOf(b.major))

  return { majors: chips, allMajors, allMajorsSentence, orRelatedField, preferred }
}

// ─── Location canonicalization (Day 13) ───────────────────────────────

export interface CanonicalLocation {
  canonical: string        // e.g. "New York, NY"
  slug: string             // e.g. "new-york-ny"
  raw: string              // original location string
  bucket: 'city' | 'multiple' | 'remote' | 'other'
}

// Explicit slug → canonical mappings for known slug-form locations
const SLUG_LOCATION_MAP: Record<string, { city: string; state: string }> = {
  'los-angeles': { city: 'Los Angeles', state: 'CA' },
  'san-francisco': { city: 'San Francisco', state: 'CA' },
  'palo-alto': { city: 'Palo Alto', state: 'CA' },
  'west-hollywood': { city: 'West Hollywood', state: 'CA' },
  'schaumburg': { city: 'Schaumburg', state: 'IL' },
  'atlanta': { city: 'Atlanta', state: 'GA' },
  'austin': { city: 'Austin', state: 'TX' },
  'chicago': { city: 'Chicago', state: 'IL' },
  'denver': { city: 'Denver', state: 'CO' },
  'seattle': { city: 'Seattle', state: 'WA' },
  'boston': { city: 'Boston', state: 'MA' },
  'portland': { city: 'Portland', state: 'OR' },
  'phoenix': { city: 'Phoenix', state: 'AZ' },
  'charlotte': { city: 'Charlotte', state: 'NC' },
  'nashville': { city: 'Nashville', state: 'TN' },
  'indianapolis': { city: 'Indianapolis', state: 'IN' },
  'columbus': { city: 'Columbus', state: 'OH' },
  'pittsburgh': { city: 'Pittsburgh', state: 'PA' },
  'minneapolis': { city: 'Minneapolis', state: 'MN' },
  'detroit': { city: 'Detroit', state: 'MI' },
  'miami': { city: 'Miami', state: 'FL' },
  'tampa': { city: 'Tampa', state: 'FL' },
  'orlando': { city: 'Orlando', state: 'FL' },
  'raleigh': { city: 'Raleigh', state: 'NC' },
  'dallas': { city: 'Dallas', state: 'TX' },
  'houston': { city: 'Houston', state: 'TX' },
  'san-diego': { city: 'San Diego', state: 'CA' },
  'san-jose': { city: 'San Jose', state: 'CA' },
  'sacramento': { city: 'Sacramento', state: 'CA' },
  'irvine': { city: 'Irvine', state: 'CA' },
  'philadelphia': { city: 'Philadelphia', state: 'PA' },
  'richmond': { city: 'Richmond', state: 'VA' },
  'baltimore': { city: 'Baltimore', state: 'MD' },
  'cincinnati': { city: 'Cincinnati', state: 'OH' },
  'cleveland': { city: 'Cleveland', state: 'OH' },
  'milwaukee': { city: 'Milwaukee', state: 'WI' },
  'st-louis': { city: 'St. Louis', state: 'MO' },
  'kansas-city': { city: 'Kansas City', state: 'MO' },
  'salt-lake-city': { city: 'Salt Lake City', state: 'UT' },
  'new-york': { city: 'New York', state: 'NY' },
}

/**
 * Canonicalize a raw location string into a city + slug, or bucket it.
 * Returns the canonical location info.
 */
export function canonicalizeLocation(raw: string): CanonicalLocation {
  if (!raw || !raw.trim()) {
    return { canonical: raw, slug: '', raw, bucket: 'other' }
  }

  const trimmed = raw.trim()
  const lower = trimmed.toLowerCase()

  // Multiple-locations patterns
  if (
    /^multiple\s+location/i.test(trimmed) ||
    lower === 'multiple-locations' ||
    lower === 'nationwide' ||
    lower === 'various locations' ||
    lower === 'various locations, us' ||
    lower.startsWith('multiple locations')
  ) {
    return { canonical: 'Multiple Locations', slug: 'multiple-locations', raw, bucket: 'multiple' }
  }

  // Remote patterns
  if (
    /^remote/i.test(trimmed) ||
    lower === 'remote, us' ||
    lower === 'remote, united states'
  ) {
    return { canonical: 'Remote', slug: 'remote', raw, bucket: 'remote' }
  }

  // Check slug-form locations (all lowercase, may have hyphens, no comma)
  if (!trimmed.includes(',') && /^[a-z-]+$/.test(trimmed)) {
    const mapped = SLUG_LOCATION_MAP[trimmed]
    if (mapped) {
      const canonical = `${mapped.city}, ${mapped.state}`
      const slug = cityStateToSlug(mapped.city, mapped.state)
      return { canonical, slug, raw, bucket: 'city' }
    }
    // Handle compound slugs like "atlanta-ga"
    const dashParts = trimmed.split('-')
    if (dashParts.length >= 2) {
      const stateCandidate = dashParts[dashParts.length - 1].toUpperCase()
      if (stateCandidate.length === 2 && US_STATES.has(stateCandidate)) {
        const cityParts = dashParts.slice(0, -1)
        const cityName = cityParts.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        const canonical = `${cityName}, ${stateCandidate}`
        const slug = cityStateToSlug(cityName, stateCandidate)
        return { canonical, slug, raw, bucket: 'city' }
      }
    }
  }

  // Standard "City, ST" or "City, ST (qualifier)" format
  const cityStateMatch = trimmed.match(/^([^,(]+),\s*([A-Z]{2})\b/)
  if (cityStateMatch) {
    const city = cityStateMatch[1].trim()
    const state = cityStateMatch[2]
    if (US_STATES.has(state)) {
      const canonical = `${city}, ${state}`
      const slug = cityStateToSlug(city, state)
      return { canonical, slug, raw, bucket: 'city' }
    }
  }

  // Location with slash (multi-city like "Houston/Dallas, TX") → multiple
  if (trimmed.includes('/') && /[A-Z]{2}/.test(trimmed)) {
    return { canonical: trimmed, slug: 'multiple-locations', raw, bucket: 'multiple' }
  }

  // Fallback: unparseable
  return { canonical: trimmed, slug: '', raw, bucket: 'other' }
}

function cityStateToSlug(city: string, state: string): string {
  return city
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') + '-' + state.toLowerCase()
}

const US_STATES = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC',
])

// ─── Sentence splitting helper ────────────────────────────────────────

function splitSentences(text: string): string[] {
  // Split on period/exclamation/question mark followed by whitespace or end,
  // semicolons, and newlines. Keep bullets/list items as separate sentences.
  return text
    .split(/(?<=[.!?])\s+|[;\n]+|\s*[•·]\s*/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}
