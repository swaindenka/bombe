// Etkileşimli eğitim: alıştırma bombası (Kablolar) üzerinde adım adım. Her adım, oyuncu
// istenen hareketi gerçekten yapınca ilerler; "Atla" ile geçilebilir.

import { t } from './i18n.js';
import { sound } from './audio.js';

// on: hangi oyuncu hareketi adımı bitirir · hl: parlatılan öğe
const STEPS = [
  { key: 'tut1', next: true, hl: '.timer-mod' },
  { key: 'tut2', on: 'view:back', hl: '[data-ctl="flip"]' },
  { key: 'tut3', on: 'view:edges', hl: '[data-ctl="edges"]' },
  { key: 'tut4', quiz: true, hl: '.ed-serial' },
  { key: 'tut5', on: 'view:front', hl: '[data-ctl="edges"], [data-ctl="flip"]' },
  { key: 'tut6', on: 'page:wires', hl: '.manual-toc a[data-page="wires"]' },
  { key: 'tut7', on: 'solved', hl: '.module[data-id]' },
  { key: 'tut8', end: true },
];

export class Tutorial {
  /**
   * @param {object} view  DefuserView (alıştırma turunda)
   * @param {object} on    { finish() }
   */
  constructor(view, { finish }) {
    this.view = view;
    this.finish = finish;
    this.i = 0;
    this.card = document.createElement('section');
    this.card.className = 'tip-card tut-card';
    this.card.setAttribute('aria-live', 'polite');
    view.root.querySelector('.game-bar').after(this.card);
    this.card.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tut]');
      if (!b) return;
      e.stopPropagation();
      const k = b.dataset.tut;
      if (k === 'end') this.end();
      else if (k === 'odd' || k === 'even') this.answer(k);
      else this.go(this.i + 1);
    });
    view.onProgress = (what) => this.progress(what);
    this.render();
  }

  get lastDigit() {
    return Number(this.view.init.edgework.serial.at(-1));
  }

  progress(what) {
    const step = STEPS[this.i];
    // Kenarlardan çıkınca arka yüze değil, modülün olduğu ön yüze dönülsün
    if (what === 'view:edges') this.view.lastFace = 'front';
    if (what === 'strike' && step.key === 'tut7') this.render(t('tutStrike'));
    else if (step.on === what) this.go(this.i + 1);
  }

  answer(k) {
    if (k === (this.lastDigit % 2 ? 'odd' : 'even')) this.go(this.i + 1);
    else this.render(t('tutWrong', { n: this.lastDigit }));
  }

  go(i) {
    sound.act('select');
    this.i = Math.min(i, STEPS.length - 1);
    // İstenen yüze zaten bakıyorsa o adımı bekletme
    if (STEPS[this.i].on === `view:${this.view.view}`) this.i++;
    this.render();
  }

  render(extra = '') {
    const s = STEPS[this.i];
    const btn = (k, label, cls = '') => `<button class="btn btn-small ${cls}" data-tut="${k}">${label}</button>`;
    const buttons = s.end
      ? btn('end', t('tutDone'), 'btn-primary')
      : s.quiz
        ? btn('odd', t('tutOdd')) + btn('even', t('tutEven'))
        : btn('next', s.next ? t('tutNext') : t('tutSkip'), s.next ? 'btn-primary' : 'btn-ghost');
    this.card.innerHTML = `<b>🎓 ${this.i + 1}/${STEPS.length}</b><p>${t(s.key)}${extra ? ` <mark>${extra}</mark>` : ''}</p><span class="tut-actions">${buttons}</span>`;
    this.view.root.querySelectorAll('.tut-hl').forEach((el) => el.classList.remove('tut-hl'));
    // Telefonda kılavuz kapalı başlar: önce onu açan düğmeyi göster
    if (s.key === 'tut6' && this.view.root.querySelector('.manual-closed')) this.view.root.querySelector('[data-ctl="manual"]')?.classList.add('tut-hl');
    if (s.hl) this.view.root.querySelectorAll(s.hl).forEach((el) => el.classList.add('tut-hl'));
  }

  end() {
    this.destroy();
    this.finish();
  }

  destroy() {
    this.view.onProgress = null;
    this.view.tutorial = false;
    this.view.root.querySelectorAll('.tut-hl').forEach((el) => el.classList.remove('tut-hl'));
    this.card.remove();
  }
}
