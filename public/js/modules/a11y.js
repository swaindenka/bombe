// Ekran okuyucu etiketleri: modüllerdeki yazısız düğmeler ne olduklarını söylesin.
// Etiketler yalnızca ekranda görünen şeyi anlatır; cevabı ya da modülün kuralını vermez.
import { getLang } from '../i18n.js';
import { colorName } from '/shared/colors.js';

const tr = () => getLang() === 'tr';
const DIRS = { tr: { N: 'yukarı', E: 'sağ', S: 'aşağı', W: 'sol' }, en: { N: 'up', E: 'right', S: 'down', W: 'left' } };
const SHAPES = { circle: 'daire', square: 'kare', triangle: 'üçgen', star: 'yıldız' };

export const aria = (text) => `aria-label="${text}"`;
export const colorLabel = (c) => colorName(getLang(), c);
export const dirLabel = (d) => aria(DIRS[tr() ? 'tr' : 'en'][d]);
export const shapeLabel = (s) => (tr() ? SHAPES[s] : s);
/** say('3. kablo: kırmızı', 'wire 3: red') → arayüz dilindeki metin */
export const say = (a, b) => (tr() ? a : b);
export const switchLabel = (name, up) => aria(say(`${name} anahtarı, ${up ? 'yukarıda' : 'aşağıda'}`, `switch ${name}, ${up ? 'up' : 'down'}`));
export const cellLabel = (i, n) => aria(say(`${Math.floor(i / n) + 1}. satır ${(i % n) + 1}. sütun`, `row ${Math.floor(i / n) + 1} column ${(i % n) + 1}`));
