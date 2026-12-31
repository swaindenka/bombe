import { COLOR_HEX } from '/shared/colors.js';
import { cb } from './cb.js';
import { aria, colorLabel } from './a11y.js';

export default {
  render(v) {
    return `<div class="tl-grid">${v.tiles
      .map(
        (c, i) =>
          `<button class="tl ${v.pressed.includes(i) ? 'off' : ''}" style="--c:${COLOR_HEX[c]}" data-act='{"press":${i}}' ${aria(colorLabel(c))}>${v.pressed.includes(i) ? '' : cb(c, 'cb-center')}</button>`
      )
      .join('')}</div>`;
  },
};
