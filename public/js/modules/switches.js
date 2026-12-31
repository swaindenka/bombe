import { COLOR_HEX } from '/shared/colors.js';
import { bombText } from '../i18n.js';
import { cb } from './cb.js';
import { aria, colorLabel, switchLabel } from './a11y.js';

export default {
  render(v, ctx) {
    const sw = v.positions
      .map(
        (up, i) =>
          `<button class="sw ${up ? 'up' : 'down'}" data-act='{"toggle":${i}}' ${switchLabel(i + 1, up)}><span class="sw-knob"></span></button>`
      )
      .join('');
    return `
      <div class="sw-lamp" role="img" ${aria(colorLabel(v.lamp))} style="--c:${COLOR_HEX[v.lamp]}">${cb(v.lamp, 'cb-center')}</div>
      <div class="sw-row">${sw}</div>
      <button class="plate-btn sw-submit" data-act='{"submit":true}'>${bombText(ctx.lang, 'submit')}</button>`;
  },
};
