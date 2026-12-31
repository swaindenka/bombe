import { glyphSvg, GLYPH_NAMES } from '/shared/glyphs.js';
import { getLang } from '../i18n.js';
import { aria } from './a11y.js';

export default {
  render(v) {
    return `<div class="gl-grid">${v.glyphs
      .map(
        (g, i) =>
          `<button class="gl-btn ${v.pressed.includes(i) ? 'done' : ''}" data-act='{"press":${i}}' ${aria(GLYPH_NAMES[getLang()][g])} aria-pressed="${v.pressed.includes(i)}"><span class="gl-led"></span>${glyphSvg(g)}</button>`
      )
      .join('')}</div>`;
  },
};
