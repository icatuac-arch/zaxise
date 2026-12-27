// Build-time import of all fact files — no fs.readFileSync needed at runtime
// This gets bundled into the serverless function

import agriculture from '../../../content/facts/agriculture.json'
import animals from '../../../content/facts/animals.json'
import archaeology from '../../../content/facts/archaeology.json'
import architecture from '../../../content/facts/architecture.json'
import art from '../../../content/facts/art.json'
import astronomy from '../../../content/facts/astronomy.json'
import biology from '../../../content/facts/biology.json'
import chemistry from '../../../content/facts/chemistry.json'
import climateWeather from '../../../content/facts/climate-weather.json'
import communication from '../../../content/facts/communication.json'
import culture from '../../../content/facts/culture.json'
import economics from '../../../content/facts/economics.json'
import energy from '../../../content/facts/energy.json'
import engineering from '../../../content/facts/engineering.json'
import environment from '../../../content/facts/environment.json'
import food from '../../../content/facts/food.json'
import geography from '../../../content/facts/geography.json'
import geology from '../../../content/facts/geology.json'
import history from '../../../content/facts/history.json'
import humanBody from '../../../content/facts/human-body.json'
import inventions from '../../../content/facts/inventions.json'
import language from '../../../content/facts/language.json'
import lawGovernment from '../../../content/facts/law-government.json'
import literature from '../../../content/facts/literature.json'
import math from '../../../content/facts/math.json'
import medicine from '../../../content/facts/medicine.json'
import music from '../../../content/facts/music.json'
import mythology from '../../../content/facts/mythology.json'
import nature from '../../../content/facts/nature.json'
import ocean from '../../../content/facts/ocean.json'
import philosophy from '../../../content/facts/philosophy.json'
import photographyFilm from '../../../content/facts/photography-film.json'
import psychology from '../../../content/facts/psychology.json'
import religion from '../../../content/facts/religion.json'
import science from '../../../content/facts/science.json'
import space from '../../../content/facts/space.json'
import sports from '../../../content/facts/sports.json'
import technology from '../../../content/facts/technology.json'
import transportation from '../../../content/facts/transportation.json'
import worldRecords from '../../../content/facts/world-records.json'

interface Fact {
  id: string
  text: string
  category: string
  explanation?: string
  tags?: string[]
  difficulty?: string
}

const ALL_FACTS: Fact[] = [
  ...agriculture, ...animals, ...archaeology, ...architecture, ...art,
  ...astronomy, ...biology, ...chemistry, ...climateWeather, ...communication,
  ...culture, ...economics, ...energy, ...engineering, ...environment,
  ...food, ...geography, ...geology, ...history, ...humanBody,
  ...inventions, ...language, ...lawGovernment, ...literature, ...math,
  ...medicine, ...music, ...mythology, ...nature, ...ocean,
  ...philosophy, ...photographyFilm, ...psychology, ...religion, ...science,
  ...space, ...sports, ...technology, ...transportation, ...worldRecords,
] as Fact[]

export function getAllFactsBundled(): Fact[] {
  return ALL_FACTS
}

export function getRandomFactBundled(): Fact {
  const idx = Math.floor(Math.random() * ALL_FACTS.length)
  return ALL_FACTS[idx]
}

export const TOTAL_FACTS = ALL_FACTS.length
