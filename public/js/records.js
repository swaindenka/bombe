// Bu tarayıcıda tutulan kişisel kayıtlar: modül istatistikleri ve süren kampanyanın yedeği.

import { storage } from './dom.js';
import { ALL_TYPES } from '/shared/modules/index.js';

const STATS = 'bombe.moduleStats';
const CAMPAIGN = 'bombe.campaign';

const load = () => {
  const s = storage.get(STATS, null);
  return s && typeof s.mods === 'object' && s.mods ? { mods: s.mods, ids: Array.isArray(s.ids) ? s.ids : [] } : { mods: {}, ids: [] };
};
const add = (s, type, d) => {
  const m = (s.mods[type] ||= { seen: 0, solved: 0, strikes: 0 });
  for (const k of Object.keys(d)) m[k] = (m[k] || 0) + d[k];
};

/** Biten turun modül raporu. Aynı sonuç yeniden gelirse (bağlantı kopması) ikinci kez yazılmaz. */
export function recordResult(r) {
  if (!r?.id || r.outcome === 'aborted' || !Array.isArray(r.modules)) return;
  const s = load();
  if (s.ids.includes(r.id)) return;
  s.ids = [...s.ids, r.id].slice(-30);
  for (const m of r.modules) add(s, m.type, { seen: 1, solved: m.solvedAtMs !== null ? 1 : 0, strikes: m.strikes || 0 });
  storage.set(STATS, s);
}

export function recordPractice(type, delta) {
  const s = load();
  add(s, type, delta);
  storage.set(STATS, s);
}

/** En çok hata yapılandan başlayarak; hata sayısı eşitse az çözülen önce */
export function moduleStats() {
  return Object.entries(load().mods)
    .filter(([type]) => ALL_TYPES.includes(type))
    .map(([type, m]) => ({ type, ...m }))
    .sort((a, b) => b.strikes - a.strikes || a.solved / a.seen - b.solved / b.seen);
}

export const clearStats = () => storage.remove(STATS);

/** Oda sahibinin tarayıcısı kampanyayı yedekler: sunucu uyuyup odayı unutsa da devam edilebilir */
export function backupCampaign(room, me) {
  const run = room.campaign?.run;
  if (room.hostId !== me || !run) return;
  if (run.over) {
    if (savedCampaign()?.seed === run.seed) storage.remove(CAMPAIGN);
    return;
  }
  const { seed, difficulty, stage, attempt, lives, maxLives, score, history } = run;
  storage.set(CAMPAIGN, { seed, difficulty, stage, attempt, lives, maxLives, score, history });
}
export const savedCampaign = () => {
  const r = storage.get(CAMPAIGN, null);
  return r && Number.isInteger(r.seed) && r.lives > 0 ? r : null;
};
export const forgetCampaign = () => storage.remove(CAMPAIGN);
