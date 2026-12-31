import wires from './wires.js';
import switches from './switches.js';
import glyphs from './glyphs.js';
import maze from './maze.js';
import safe from './safe.js';
import stroop from './stroop.js';
import tiles from './tiles.js';
import rhythm from './rhythm.js';
import arrows from './arrows.js';
import patch from './patch.js';
import gauges from './gauges.js';
import cipher from './cipher.js';
import homophones from './homophones.js';
import scale from './scale.js';
import elevator from './elevator.js';
import logic from './logic.js';
import gears from './gears.js';
import lights from './lights.js';
import numpath from './numpath.js';
import codebreaker from './codebreaker.js';
import nonogram from './nonogram.js';
import circuit from './circuit.js';
import twinmaze from './twinmaze.js';
import coolant from './coolant.js';
import passphrase from './passphrase.js';
import radio from './radio.js';
import pressure from './pressure.js';
import verify from './verify.js';

export const MODULES = {
  wires,
  switches,
  glyphs,
  maze,
  safe,
  stroop,
  tiles,
  rhythm,
  arrows,
  patch,
  gauges,
  cipher,
  homophones,
  scale,
  elevator,
  logic,
  gears,
  lights,
  numpath,
  codebreaker,
  nonogram,
  circuit,
  twinmaze,
  coolant,
  passphrase,
  radio,
  pressure,
  verify,
};

// Zorluk kademeleri: seviyeler modülleri bu sırayla tanıtır
export const TIERS = {
  1: ['wires', 'switches', 'tiles', 'glyphs', 'arrows'],
  2: ['maze', 'scale', 'patch', 'elevator', 'stroop', 'safe', 'gauges'],
  3: ['rhythm', 'cipher', 'logic', 'gears', 'lights', 'numpath', 'codebreaker', 'nonogram', 'homophones'],
  // Uzman kademesi: çok zor modüller; yalnızca son seviyelerde ve kampanyanın son bölümlerinde çıkar
  4: ['circuit', 'twinmaze'],
};
export const NEEDY_TIERS = {
  1: ['coolant', 'passphrase'],
  2: ['radio', 'verify', 'pressure'],
};

export const REGULAR_TYPES = [...TIERS[1], ...TIERS[2], ...TIERS[3], ...TIERS[4]];
/** Uzman kademesi hariç modüller (hazır ayarların çoğu bunları kullanır) */
export const STANDARD_TYPES = [...TIERS[1], ...TIERS[2], ...TIERS[3]];
export const NEEDY_TYPES = [...NEEDY_TIERS[1], ...NEEDY_TIERS[2]];
export const ALL_TYPES = [...REGULAR_TYPES, ...NEEDY_TYPES];

// Alışkın bir ekibin bir modüle harcadığı tahmini süre (sn). Kampanya süresini ve seviyelerin
// ağır bulmaca sayısını bu tablo belirler; dengeyi değiştirmek için önce burayı düzeltin.
export const EFFORT = {
  wires: 35, switches: 35, tiles: 40, glyphs: 45, arrows: 40,
  maze: 55, scale: 60, patch: 50, elevator: 60, stroop: 45, safe: 50, gauges: 50,
  rhythm: 45, cipher: 65, logic: 70, homophones: 55,
  gears: 85, lights: 90, numpath: 80, codebreaker: 100, nonogram: 110,
  circuit: 110, twinmaze: 110,
};
export const NEEDY_EFFORT = 20;
/** Kafa yoran, uzun süren bulmacalar: bir bombaya kaç tane düşeceği sınırlanır */
export const HEAVY_TYPES = REGULAR_TYPES.filter((t) => EFFORT[t] >= 80);
export const effortOf = (types, needy = 0) => types.reduce((a, t) => a + EFFORT[t], 0) + needy * NEEDY_EFFORT;

// Sürekli ilgi isteyen modüllerin zamanlaması (ms). Modül kendi activeFor değerini verebilir.
export const NEEDY_TIMING = {
  firstDelay: [25000, 50000],
  delay: [20000, 45000],
  activeFor: 40000,
};
