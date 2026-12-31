// Sayfa içi onay ve bilgi pencereleri (tarayıcının confirm/prompt pencereleri yerine).
// <dialog> odağı içeride tutar, Esc ile kapanır, arkadaki oyunu dondurmaz.

import { t } from './i18n.js';
import { esc } from './dom.js';

function open(html, setup) {
  return new Promise((resolve) => {
    const before = document.activeElement;
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `<form method="dialog">${html}</form>`;
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close(''); // pencerenin dışına tıklama
    });
    d.addEventListener('close', () => {
      d.remove();
      before?.focus?.({ preventScroll: true });
      resolve(d.returnValue === 'ok');
    });
    document.body.appendChild(d);
    d.showModal();
    setup?.(d);
  });
}

/** Evet/hayır sorusu → Promise<boolean> */
export const confirmDialog = (text, { ok = t('yesDo'), danger = false } = {}) =>
  open(
    `<p id="dlgText">${esc(text)}</p>
     <div class="dlg-actions"><button class="btn" value="">${esc(t('cancel'))}</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" value="ok">${esc(ok)}</button></div>`,
    (d) => d.setAttribute('aria-labelledby', 'dlgText')
  );

/** Panoya kopyalanamayan bağlantı: elle kopyalansın diye seçili gösterilir */
export const linkDialog = (label, url) =>
  open(
    `<label class="field"><span>${esc(label)}</span><input readonly value="${esc(url)}"></label>
     <div class="dlg-actions"><button class="btn btn-primary" value="ok">${esc(t('close'))}</button></div>`,
    (d) => d.querySelector('input').select()
  );
