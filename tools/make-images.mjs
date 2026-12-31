// Önizleme görselini (public/img/og.png) ve uygulama simgelerini yeniden üretir.
// Bomba, oyunun kendi ekranından alınır: node tools/make-images.mjs

import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '@playwright/test';
import { createServer } from '../server/index.js';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/img');
const srv = await createServer({ port: 0, dataFile: null, gameOptions: { startDelayMs: 0, seed: 12 } });
const browser = await chromium.launch();
const base = `http://localhost:${srv.port}`;

const page = await browser.newPage({ viewport: { width: 1300, height: 940 }, deviceScaleFactor: 2, locale: 'tr-TR' });
await page.goto(base);
await page.fill('#nameInput', 'Deniz');
await page.click('[data-ui=create]');
await page.waitForSelector('.lobby');
await page.evaluate(async () => {
  const { socket } = await import('/js/net.js');
  socket.emit('room:settings', { mode: 'free', free: { regular: 5, needy: 0, events: false, pool: ['wires', 'glyphs', 'arrows', 'stroop', 'maze'] } });
  socket.emit('game:start');
});
await page.waitForSelector('.game-defuser');
// Boş yuva kalmasın: modülleri ön yüzde topla
await page.evaluate(() => {
  document.querySelector('.tip-card')?.remove();
  const front = document.querySelector('.face.front');
  const empties = [...front.querySelectorAll('.module.empty')];
  for (const m of document.querySelectorAll('.face.back .module[data-id]')) empties.shift()?.replaceWith(m);
  document.getElementById('tmDigits').id = '';
  document.querySelector('.tm-digits').textContent = '04:07';
  for (const el of [document.body, document.documentElement, ...document.querySelectorAll('.stage, .game, #screen, #app')]) el.style.background = 'transparent';
});
await page.waitForTimeout(400);
const bomb = await page.locator('.bomb').screenshot({ omitBackground: true });

const mark = (r = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><rect width="100" height="100" rx="${r}" fill="#171c22"/>
  <g transform="translate(50 53) scale(.72) translate(-50 -53)"><circle cx="45" cy="60" r="33" fill="#2b323b" stroke="#ff5a36" stroke-width="5"/><path d="M33 47a18 18 0 0 1 12-7" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M64 33q9-17 24-12" stroke="#c9a46a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="90" cy="20" r="8" fill="#ff5a36"/><circle cx="90" cy="20" r="4" fill="#ffd36b"/></g></svg>`;

const shot = async (name, w, h, html, transparent = false) => {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}</style>${html}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, name), omitBackground: transparent });
  await p.close();
};
const icon = (s, r) => `<div style="width:${s}px;height:${s}px;display:flex">${mark(r)}</div>`;
await shot('icon-192.png', 192, 192, icon(192, 22), true);
await shot('icon-512.png', 512, 512, icon(512, 22), true);
await shot('icon-maskable-512.png', 512, 512, icon(512, 0));
await shot('icon-180.png', 180, 180, icon(180, 0));
await shot(
  'og.png',
  1200,
  630,
  `<link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&display=swap" rel="stylesheet">
  <div style="width:1200px;height:630px;background:radial-gradient(ellipse at 75% 40%,#2a3441,#0f1216 70%);color:#e8ecf1;font-family:Rajdhani,sans-serif;position:relative;overflow:hidden">
    <div style="position:absolute;left:56px;top:150px;width:440px">
      <div style="font-weight:700;font-size:112px;letter-spacing:.1em;line-height:1">BOMBE</div>
      <div style="height:6px;width:120px;background:#ff5a36;margin:18px 0 22px"></div>
      <div style="font-weight:600;font-size:38px;line-height:1.2">Biri bombayı görür.<br>Diğerleri nasıl söküleceğini bilir.</div>
      <div style="font-size:26px;color:#ffb39f;margin-top:26px;font-weight:600">Tarayıcıda, arkadaşlarınla.</div>
    </div>
    <img src="data:image/png;base64,${bomb.toString('base64')}" style="position:absolute;left:520px;top:92px;width:640px;transform:rotate(-2deg)">
  </div>`
);
await browser.close();
await srv.close();
console.log('Görseller yazıldı:', OUT);
