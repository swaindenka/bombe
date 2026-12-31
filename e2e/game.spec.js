import { test, expect, createRoom, joinRoom, practice, send } from './helpers.js';
import { ALL_TYPES } from '../shared/modules/index.js';

// Kesilen kablonun düğmesi kalkar; bu yüzden sırayla değil numarayla seçilir
const cutWire = (page, i) => page.locator(`.wire-hit[data-act='{"cut":${i}}']`).dispatchEvent('click');

test('eğitim baştan sona oynanır', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-ui=tutorial]'); // ad yazmadan
  const card = page.locator('.tut-card');
  await expect(card).toContainText('1/8');
  await card.locator('[data-tut=next]').click();
  await expect(page.locator('#countdown')).not.toHaveClass(/on/, { timeout: 5000 });
  await page.keyboard.press('Space');
  await expect(card).toContainText('3/8');
  await page.keyboard.press('e');
  await expect(card).toContainText('4/8');
  const serial = await page.locator('.ed-serial b').innerText();
  const odd = Number(serial.at(-1)) % 2 === 1;
  await card.locator(odd ? '[data-tut=even]' : '[data-tut=odd]').click();
  await expect(card.locator('mark')).toContainText(serial.at(-1));
  await card.locator(odd ? '[data-tut=odd]' : '[data-tut=even]').click();
  await expect(card).toContainText('5/8');
  await page.keyboard.press('e');
  await expect(card).toContainText('6/8');
  await expect(page.locator('#page-wires')).not.toBeInViewport();
  await page.locator('.manual-toc a[data-page=wires]').click();
  await expect(card).toContainText('7/8');
  // Doğru kabloyu bulana kadar kes: hata bombayı patlatmaz
  for (let i = 0; i < 6 && !(await card.innerText()).includes('8/8'); i++) {
    await cutWire(page, i);
    await page.waitForTimeout(250);
  }
  await expect(card).toContainText('8/8');
  await card.locator('[data-tut=end]').click();
  await expect(card).toHaveCount(0);
  await expect(page.locator('.game-defuser')).toBeVisible();
});

test('bütün modüller çizilir; her düğmenin okunabilir adı vardır; kılavuz o sayfada açılır', async ({ page }) => {
  test.setTimeout(120_000);
  await createRoom(page);
  for (const type of ALL_TYPES) {
    await practice(page, type);
    const mod = page.locator(`.m-${type}`);
    await expect(mod.locator('.mod-unknown')).toHaveCount(0);
    const unnamed = await mod.evaluate((el) => {
      const isOn = (b) => !b.disabled;
      return [...el.querySelectorAll('button, [role=button]')].filter((b) => isOn(b) && !(b.getAttribute('aria-label') || b.textContent).trim()).map((b) => b.outerHTML.slice(0, 120));
    });
    expect(unnamed, type).toEqual([]);
    await expect(page.locator(`#page-${type}`)).toBeInViewport();
    await send(page, 'game:abort');
    await expect(page.locator('.lobby')).toBeVisible();
  }
});

test('iki oyuncu: imhacı koparsa oyun durur, bombayı oda sahibi devralır', async ({ browser }) => {
  const a = await (await browser.newContext({ locale: 'tr-TR' })).newPage();
  const b = await (await browser.newContext({ locale: 'tr-TR' })).newPage();
  const code = await createRoom(a, 'Ayşe');
  await joinRoom(b, code, 'Burak');
  await a.locator('[data-defuser]').click();
  await a.click('[data-ui=start]');
  await expect(b.locator('.game-defuser')).toBeVisible();
  await expect(a.locator('.game-expert')).toBeVisible();
  await expect(a.locator('.locked-page')).toHaveCount(0);
  await expect(a.locator('#countdown')).not.toHaveClass(/on/);
  await b.context().close();
  await expect(a.locator('#pauseOverlay')).toHaveClass(/on/);
  await expect(a.locator('#pauseCard')).toContainText('Burak');
  await a.locator('[data-ui=takeover]').click();
  await expect(a.locator('.game-defuser')).toBeVisible();
  await expect(a.locator('#soloManual')).toBeVisible();
  await expect(a.locator('#pauseOverlay')).not.toHaveClass(/on/);
  // Turu bitir: sayfa içi onay, Esc vazgeçer
  await a.click('[data-ctl=abort]');
  await expect(a.locator('dialog.dlg')).toBeVisible();
  await a.keyboard.press('Escape');
  await expect(a.locator('dialog.dlg')).toHaveCount(0);
  await expect(a.locator('.result-overlay')).toHaveCount(0);
  await a.click('[data-ctl=abort]');
  await a.locator('dialog.dlg [value=ok]').click();
  await expect(a.locator('.result-overlay')).toBeVisible();
  await a.context().close();
});

test('oda sahibi oyun sırasında koparsa yeni sahibin düğmeleri gelir', async ({ browser }) => {
  const a = await (await browser.newContext({ locale: 'tr-TR' })).newPage();
  const b = await (await browser.newContext({ locale: 'tr-TR' })).newPage();
  const code = await createRoom(a, 'Ayşe');
  await joinRoom(b, code, 'Burak');
  await a.click('[data-ui=start]'); // imhacı Ayşe
  await expect(b.locator('.game-expert')).toBeVisible();
  await expect(b.locator('[data-ctl=abort]')).toHaveCount(0);
  await a.context().close();
  await expect(b.locator('#pauseCard')).toContainText('Ayşe');
  await expect(b.locator('[data-ctl=abort]')).toBeVisible({ timeout: 5000 });
  await expect(b.locator('[data-ui=takeover]')).toHaveCount(1);
  await b.context().close();
});

test('klavye: Tab ile kabloya gidilir, Enter keser; görünmeyen yüz odak almaz', async ({ page }) => {
  await createRoom(page);
  await practice(page, 'wires');
  await expect(page.locator('.wire-hit').first()).toHaveAttribute('aria-label', /^1\. kablo: /);
  await page.keyboard.press('Tab');
  await page.locator('.wire-hit').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.tm-practice')).toContainText(/✓ 1|✕ 1/);
  await expect(page.locator('.face.back')).toHaveAttribute('inert', '');
  // Fareyle bir düğmeye bastıktan sonra Boşluk yine bombayı çevirir
  await page.click('[data-ctl=edges]');
  await page.click('[data-ctl=edges]');
  await page.keyboard.press('Space');
  await expect(page.locator('#bombView')).toHaveClass(/show-back/);
  await expect(page.locator('.face.front')).toHaveAttribute('inert', '');
});

test('bombayı çevirirken her karede tek yüz görünür', async ({ page }) => {
  await createRoom(page);
  await send(page, 'room:settings', { mode: 'free', free: { regular: 10, needy: 0, events: false } });
  await send(page, 'game:start');
  await expect(page.locator('#countdown')).not.toHaveClass(/on/, { timeout: 5000 });
  await page.locator('.tip-card [data-ui=tipOk]').click();
  const shown = () => page.evaluate(() => ['front', 'back'].filter((f) => getComputedStyle(document.querySelector(`.face.${f}`)).visibility === 'visible'));
  expect(await shown()).toEqual(['front']);
  await page.keyboard.press('Space');
  // Dönüş boyunca her karede tek yüz görünür
  const frames = await page.evaluate(async () => {
    const out = [];
    const end = performance.now() + 900;
    while (performance.now() < end) {
      out.push(['front', 'back'].filter((f) => getComputedStyle(document.querySelector(`.face.${f}`)).visibility === 'visible').length);
      await new Promise(requestAnimationFrame);
    }
    return out;
  });
  expect(Math.max(...frames)).toBe(1);
  expect(await shown()).toEqual(['back']);
});

test('istatistikler: alıştırma sonuçları lobide görünür, sıfırlanır; kampanya yedeği yeni odada sürer', async ({ page }) => {
  await createRoom(page);
  await practice(page, 'wires');
  for (let i = 0; i < 6 && !(await page.locator('.tm-practice').innerText()).includes('✓ 1'); i++) {
    await cutWire(page, i);
    await page.waitForTimeout(200);
  }
  await send(page, 'game:abort');
  await expect(page.locator('.mod-stats')).toContainText('Kablolar');
  await expect(page.locator('.mod-stats')).toContainText('1/1');
  await page.click('[data-ui=clearStats]');
  await page.locator('dialog.dlg [value=ok]').click();
  await expect(page.locator('.mod-stats')).toHaveCount(0);

  await send(page, 'campaign:restore', { seed: 77, difficulty: 'normal', stage: 6, attempt: 0, lives: 2, score: 3000, history: [] });
  await expect(page.locator('.camp-status')).toContainText('6/12');
  await page.click('[data-ui=leave]');
  await page.click('[data-ui=create]');
  await page.locator('[data-mode=campaign]').click();
  await page.click('[data-ui=campaignRestore]');
  await expect(page.locator('.camp-status')).toContainText('6/12');
});

test('telefon: ana sayfa, lobi ve alıştırma yatay taşmaz; İngilizce arayüz çalışır', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.goto('/');
  expect(await overflow()).toBeLessThanOrEqual(0);
  await createRoom(page);
  for (const mode of ['level', 'campaign', 'free', 'solo', 'practice']) {
    await send(page, 'room:settings', { mode });
    await expect(page.locator(`[data-mode=${mode}]`)).toHaveClass(/on/);
    expect(await overflow(), mode).toBeLessThanOrEqual(0);
  }
  await page.click('[data-lang=en]');
  await expect(page.locator('[data-mode=practice]')).toContainText('Practice');
  await practice(page, 'glyphs');
  expect(await overflow()).toBeLessThanOrEqual(0);
  await page.click('[data-ctl=manual]');
  await expect(page.locator('#page-glyphs')).toBeInViewport();
});
