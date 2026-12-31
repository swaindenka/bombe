import { expect, test as base } from '@playwright/test';

/** Her testte tarayıcı hataları toplanır; beklenmeyen hata testi düşürür */
export const test = base.extend({
  errors: [
    async ({ context }, use) => {
      const errors = [];
      const watch = (p) => {
        p.on('pageerror', (e) => errors.push(e.message));
        p.on('console', (m) => m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text()) && errors.push(m.text()));
      };
      context.on('page', watch);
      await use(errors);
      expect(errors, 'tarayıcı hatası olmamalı').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Oyunun kendi soketinden mesaj gönder */
export const send = (page, ev, data) => page.evaluate(async ([e, d]) => (await import('/js/net.js')).socket.emit(e, d), [ev, data]);

export async function createRoom(page, name = 'Ayşe') {
  await page.goto('/');
  await page.fill('#nameInput', name);
  await page.click('[data-ui=create]');
  await expect(page.locator('.lobby')).toBeVisible();
  return page.locator('#roomCode').innerText();
}

export async function joinRoom(page, code, name) {
  await page.goto(`/?room=${code}`);
  await page.fill('#nameInput', name);
  await page.click('[data-ui=join]');
  await expect(page.locator('.lobby')).toBeVisible();
}

export async function practice(page, type) {
  await send(page, 'room:settings', { mode: 'practice', practiceType: type });
  await send(page, 'game:start');
  await expect(page.locator(`.game-defuser .m-${type}`)).toBeVisible();
  await expect(page.locator('#countdown')).not.toHaveClass(/on/, { timeout: 5000 });
}
