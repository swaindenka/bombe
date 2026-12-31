import { ALPHABET, encode, decode, decodeLetter, cipherChannel } from '/shared/modules/cipher.js';
import { CIPHER_WORDS } from '/shared/words.js';
import { ident, needs, steps, example, warn, mark } from './common.js';

export default (L, CL) => {
  const tr = L === 'tr';
  const list = CIPHER_WORDS[CL] || CIPHER_WORDS.tr;

  // Kelime → kanal numarası, alfabetik
  const channels = list
    .slice()
    .sort()
    .map((w) => `<span>${w} <b>${cipherChannel(w, CL)}</b></span>`)
    .join('');

  // Numaralı alfabe şeridi: uzman harfleri kendisi geri sayar
  const strip = `<div class="alpha-strip">${ALPHABET.split('')
    .map((c, i) => `<span><b>${c}</b><small>${i + 1}</small></span>`)
    .join('')}</div>`;

  // Örnek: listedeki ilk kelime, kaydırma 6
  const exWord = list[0];
  const exCode = encode(exWord, 6);
  const c0 = exCode[0];
  const n0 = ALPHABET.indexOf(c0) + 1;
  const d0 = decodeLetter(c0, 6);
  const back = n0 - 6 > 0 ? `${n0 - 6}` : `${n0 - 6} + 26 = ${n0 + 20}`;

  return `
    ${ident(L, tr ? 'Ekranında anlamsız 5 harfli bir kod, altında iki haneli numara yazan dört düğme.' : 'A meaningless five-letter code and four buttons with two-digit numbers.')}
    ${needs(L, 'cipher')}
    ${steps(
      tr
        ? [
            `${mark('Kaydırma')} = pil sayısı + 2; seri numarasında sesli harf varsa ${mark('+1 daha')}.`,
            `Koddaki her harf, gerçek harfin alfabede kaydırma kadar ${mark('ilerisidir')}. Çözmek için her harften o kadar ${mark('geri sayın')}. A’dan geri sayarken Z’ye dönün.`,
            `Çıkan kelimeyi aşağıdaki listede bulun ve yanındaki ${mark('kanal numarasını')} söyleyin; imhacı o numaraya basar.`,
          ]
        : [
            `${mark('Shift')} = battery count + 2; if the serial has a vowel, ${mark('+1 more')}.`,
            `Each code letter is the real letter moved ${mark('forward')} by the shift. To decode, ${mark('count back')} that many letters. Counting back past A wraps to Z.`,
            `Find the word in the list below and read out its ${mark('channel number')}; the defuser presses that number.`,
          ]
    )}
    ${strip}
    <h3>${tr ? 'Kelimeler ve kanalları' : 'Words and their channels'}</h3>
    <div class="word-list channels">${channels}</div>
    ${example(
      L,
      tr
        ? `3 pil, sesli harf var → kaydırma 3 + 2 + 1 = <b>6</b>. Kod <b>${exCode}</b>: ${c0} (${n0}) − 6 = ${back} → <b>${d0}</b>, sonra diğer harfler… → <b>${decode(exCode, 6)}</b> → <b>${cipherChannel(exWord, CL)}</b> numaralı düğme.`
        : `3 batteries and a vowel → shift 3 + 2 + 1 = <b>6</b>. Code <b>${exCode}</b>: ${c0} (${n0}) − 6 = ${back} → <b>${d0}</b>, then the rest… → <b>${decode(exCode, 6)}</b> → button <b>${cipherChannel(exWord, CL)}</b>.`
    )}
    ${warn(
      L,
      tr
        ? [
            `Kod 26 harfli Latin alfabesindedir: Q, W, X vardır; Ç, Ğ, İ, Ö, Ş, Ü yoktur. Ekrandaki I noktasızdır.`,
            'İlk 2–3 harf çoğu zaman kelimeyi ele verir. Çıkan kelime listede yoksa kaydırmayı yanlış hesapladınız. Kod hiç değişmez; yanlış düğme hata yazdırır.',
          ]
        : ['The code uses the 26-letter Latin alphabet.', 'The first 2–3 letters usually give the word away. If your word is not in the list, the shift is wrong. The code never changes; a wrong button causes a strike.']
    )}`;
};
