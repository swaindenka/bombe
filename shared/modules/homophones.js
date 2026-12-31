// SESTEŞ: Ekranda bir kelime, altında dört kelimeli düğme. Kelimeler birbirine çok benzer;
// asıl zorluk doğru kelimeyi sesli olarak tarif etmek. Kılavuzdaki tabloda ekrandaki kelimenin
// karşılığı olan kelimeye basılır. Üç aşama.

import { HOMOPHONES, HOMOPHONE_GROUPS } from '../words.js';

export const HOMOPHONE_STAGES = 3;

function newStage(rng, lang) {
  const list = HOMOPHONES[lang] || HOMOPHONES.tr;
  const [display, target] = rng.pick(list);
  // Düğmelerde önce hedefe en çok benzeyen kelimeler bulunsun: iş doğru tarif etmeye kalsın
  const twins = (HOMOPHONE_GROUPS[lang] || HOMOPHONE_GROUPS.tr).find((g) => g.includes(target)).filter((w) => w !== target);
  const near = rng.shuffle(twins).slice(0, 2);
  const far = rng.sample(list.map((p) => p[0]).filter((w) => w !== target && !near.includes(w)), 3 - near.length);
  return { display, target, buttons: rng.shuffle([target, ...near, ...far]) };
}

export default {
  type: 'homophones',
  needy: false,
  generate(rng, e, lang) {
    return { stage: 1, current: newStage(rng, lang) };
  },
  view(s) {
    return { stage: s.stage, display: s.current.display, buttons: s.current.buttons.slice() };
  },
  action(s, a, ctx) {
    const i = a && a.press;
    if (!Number.isInteger(i) || i < 0 || i > 3) return {};
    const ok = s.current.buttons[i] === s.current.target;
    if (ok && s.stage === HOMOPHONE_STAGES) return { solved: true, changed: true };
    if (ok) s.stage++;
    s.current = newStage(ctx.rng, ctx.lang);
    return ok ? { changed: true } : { strike: true, changed: true };
  },
};
