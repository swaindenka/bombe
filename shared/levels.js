// Hazır seviyeler ve serbest mod sınırları.
// Seviyeler modülleri kademeli tanıtır: her seviyenin "yeni" modülleri önceki seviyelerde görülmemiş olanlardır.

import { REGULAR_TYPES, STANDARD_TYPES, NEEDY_TYPES, ALL_TYPES, TIERS, NEEDY_TIERS } from './modules/index.js';

const T1 = TIERS[1];
const ALL = REGULAR_TYPES;
const N1 = NEEDY_TIERS[1];
const NALL = NEEDY_TYPES;
// Her seviye en fazla 2–3 yeni şey tanıtır; süre/modül oranı seviye ilerledikçe ~100 sn'den ~62 sn'ye iner.
// heavy: bombadaki ağır bulmaca sayısı (HEAVY_TYPES). Sabit olduğu için aynı seviyenin bombaları denk olur.
const L3 = [...T1, 'maze', 'scale'];
const L4 = [...L3, 'patch'];
const L5 = [...L4, 'elevator', 'stroop'];
const L6 = [...L5, 'safe', 'gauges'];
const L7 = [...L6, 'rhythm', 'cipher'];
const L8 = [...L7, 'logic', 'homophones'];
const L9 = [...L8, 'gears', 'lights'];
const L10 = [...L9, 'numpath'];
const L11 = [...L10, 'codebreaker', 'nonogram'];

export const MAX_SLOTS = 11; // 12 yuvadan biri sayaç

export const LEVELS = [
  { id: 'l1', name: { tr: 'Acemi Eğitimi', en: 'Rookie Training' }, regular: 3, needy: 0, time: 300, strikes: 3, pool: ['wires', 'switches', 'tiles'], needyPool: [], events: false },
  { id: 'l2', name: { tr: 'Isınma Turu', en: 'Warm-up' }, regular: 4, needy: 0, time: 330, strikes: 3, pool: T1, needyPool: [], events: false },
  { id: 'l3', name: { tr: 'Yol Haritası', en: 'Road Map' }, regular: 4, needy: 0, time: 330, strikes: 3, pool: L3, needyPool: [], events: false },
  { id: 'l4', name: { tr: 'İlk Nöbet', en: 'First Watch' }, regular: 4, needy: 1, time: 330, strikes: 3, pool: L4, needyPool: ['coolant'], events: false },
  { id: 'l5', name: { tr: 'Kat Kat', en: 'Floor by Floor' }, regular: 5, needy: 1, time: 360, strikes: 3, pool: L5, needyPool: ['coolant'], events: false },
  { id: 'l6', name: { tr: 'Sıcak Masa', en: 'Hot Desk' }, regular: 5, needy: 1, time: 360, strikes: 3, pool: L6, needyPool: N1, events: false },
  { id: 'l7', name: { tr: 'Gece Vardiyası', en: 'Night Shift' }, regular: 6, needy: 1, time: 390, strikes: 3, pool: L7, needyPool: [...N1, 'radio'], events: true },
  { id: 'l8', name: { tr: 'Devre Arası', en: 'Short Circuit' }, regular: 6, needy: 1, time: 390, strikes: 3, pool: L8, needyPool: [...N1, 'radio', 'verify'], events: true },
  { id: 'l9', name: { tr: 'Kalabalık Panel', en: 'Crowded Panel' }, regular: 7, needy: 2, heavy: 2, time: 455, strikes: 3, pool: L9, needyPool: NALL, events: true },
  { id: 'l10', name: { tr: 'Çift Taraflı', en: 'Double Sided' }, regular: 8, needy: 2, heavy: 2, time: 500, strikes: 3, pool: L10, needyPool: NALL, events: true },
  { id: 'l11', name: { tr: 'Kırmızı Alarm', en: 'Red Alert' }, regular: 9, needy: 2, heavy: 3, time: 560, strikes: 2, pool: L11, needyPool: NALL, events: true },
  { id: 'l12', name: { tr: 'Son Durak', en: 'Last Stop' }, regular: 9, needy: 2, heavy: 4, time: 560, strikes: 2, pool: ALL, needyPool: NALL, events: true },
];

// Her seviyenin ilk kez tanıttığı modüller
{
  const seen = new Set();
  for (const lv of LEVELS) {
    lv.introduces = [...lv.pool, ...lv.needyPool].filter((t) => !seen.has(t));
    lv.introduces.forEach((t) => seen.add(t));
  }
}

export const FREE_LIMITS = {
  time: [60, 1200],
  regular: [1, 10],
  needy: [0, 3],
  strikes: [1, 5],
};

// Serbest mod için hazır zorluk ayarları (lobi düğmeleri doldurur; oda sahibi sonra değiştirebilir)
export const FREE_PRESETS = {
  easy: { time: 420, regular: 4, needy: 0, strikes: 4, events: false, pool: [...TIERS[1], ...TIERS[2]], needyPool: NEEDY_TIERS[1] },
  normal: { time: 390, regular: 6, needy: 1, strikes: 3, events: true, pool: STANDARD_TYPES, needyPool: NEEDY_TYPES },
  hard: { time: 480, regular: 8, needy: 2, strikes: 2, events: true, pool: STANDARD_TYPES, needyPool: NEEDY_TYPES },
  expert: { time: 600, regular: 10, needy: 1, strikes: 1, events: true, pool: REGULAR_TYPES, needyPool: NEEDY_TYPES },
};
export const PRESET_IDS = Object.keys(FREE_PRESETS);

// TEK KİŞİLİK MOD: tek oyuncu hem bombayı hem kılavuzu görür. Kılavuzla bomba arasında gidip
// geldiği için süreler cömerttir. Her zorluğun kendi rekor listesi vardır (solo-<zorluk>).
export const SOLO_PRESETS = {
  easy: { time: 480, regular: 4, needy: 0, strikes: 4, events: false, pool: [...TIERS[1], ...TIERS[2]], needyPool: [] },
  normal: { time: 540, regular: 5, needy: 1, strikes: 3, events: false, pool: STANDARD_TYPES, needyPool: NEEDY_TIERS[1] },
  hard: { time: 600, regular: 7, needy: 1, strikes: 3, events: true, pool: STANDARD_TYPES, needyPool: NEEDY_TYPES },
  expert: { time: 720, regular: 9, needy: 2, strikes: 2, events: true, pool: REGULAR_TYPES, needyPool: NEEDY_TYPES },
};
export const SOLO_IDS = Object.keys(SOLO_PRESETS);
export const soloRecordId = (id) => `solo-${SOLO_PRESETS[id] ? id : 'normal'}`;

// ALIŞTIRMA: tek modül, ard arda yeni sorular. Kılavuz yanda açıktır, hata bombayı patlatmaz.
export const PRACTICE_TIME = 3599; // sayaç dört haneli kalsın (59:59)
export function practiceConfig(type) {
  const id = ALL_TYPES.includes(type) ? type : 'wires';
  const needy = NEEDY_TYPES.includes(id);
  return {
    levelId: null, practice: true, practiceType: id, solo: true, introduces: [], events: false,
    time: PRACTICE_TIME, strikes: 1, regular: needy ? 0 : 1, needy: needy ? 1 : 0, pool: needy ? [] : [id], needyPool: needy ? [id] : [],
  };
}

/** Serbest ve tek kişilik modda ağır bulmaca üst sınırı: modüllerin en çok %40'ı */
export const heavyLimit = (regular) => Math.max(1, Math.floor(regular * 0.4));

export const DEFAULT_FREE = {
  time: 300,
  regular: 5,
  needy: 1,
  strikes: 3,
  events: true,
  pool: STANDARD_TYPES.slice(), // uzman kademesi serbest modda elle seçilir
  needyPool: NEEDY_TYPES.slice(),
};

const clamp = (v, [a, b], d) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d;
};

/** İstemciden gelen serbest mod ayarlarını doğrular */
export function sanitizeFree(f = {}) {
  const out = {
    time: clamp(f.time, FREE_LIMITS.time, DEFAULT_FREE.time),
    regular: clamp(f.regular, FREE_LIMITS.regular, DEFAULT_FREE.regular),
    needy: clamp(f.needy, FREE_LIMITS.needy, DEFAULT_FREE.needy),
    strikes: clamp(f.strikes, FREE_LIMITS.strikes, DEFAULT_FREE.strikes),
    events: f.events === undefined ? DEFAULT_FREE.events : !!f.events,
    pool: Array.isArray(f.pool) ? f.pool.filter((t) => REGULAR_TYPES.includes(t)) : DEFAULT_FREE.pool.slice(),
    needyPool: Array.isArray(f.needyPool)
      ? f.needyPool.filter((t) => NEEDY_TYPES.includes(t))
      : DEFAULT_FREE.needyPool.slice(),
  };
  out.pool = [...new Set(out.pool)];
  out.needyPool = [...new Set(out.needyPool)];
  if (!out.pool.length) out.pool = DEFAULT_FREE.pool.slice();
  if (!out.needyPool.length) out.needy = 0;
  if (out.regular + out.needy > MAX_SLOTS) out.needy = MAX_SLOTS - out.regular;
  return out;
}

/** Oda ayarlarından bu turun bomba yapılandırmasını çıkarır */
export function bombConfig(settings) {
  if (settings.mode === 'level') {
    const lv = LEVELS.find((l) => l.id === settings.levelId) || LEVELS[0];
    return {
      levelId: lv.id,
      regular: lv.regular,
      needy: lv.needy,
      time: lv.time,
      strikes: lv.strikes,
      pool: lv.pool,
      needyPool: lv.needyPool,
      events: lv.events,
      introduces: lv.introduces,
      heavy: lv.heavy,
    };
  }
  if (settings.mode === 'practice') return practiceConfig(settings.practiceType);
  if (settings.mode === 'solo') {
    const id = SOLO_PRESETS[settings.soloDifficulty] ? settings.soloDifficulty : 'normal';
    const p = SOLO_PRESETS[id];
    return { levelId: null, recordId: soloRecordId(id), solo: true, soloDifficulty: id, introduces: [], heavyMax: heavyLimit(p.regular), ...p, pool: p.pool.slice(), needyPool: p.needyPool.slice() };
  }
  const f = sanitizeFree(settings.free);
  return { levelId: null, introduces: [], heavyMax: heavyLimit(f.regular), ...f };
}

/** Basit puan: imha edilirse süre ve hatasızlık ödüllendirilir */
export function scoreFor(result) {
  if (result.outcome === 'defused') {
    return Math.max(0, 1000 + result.total * 100 + Math.floor(result.remainingMs / 1000) * 3 - result.strikes * 150);
  }
  if (result.outcome === 'exploded') return result.solved * 80;
  return 0;
}
