// Oda yaşam döngüsü: sahiplik, kopan oyuncular, imhacı devri, kalıcı kayıt, alıştırma modu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { io as ioc } from 'socket.io-client';
import { createServer } from '../server/index.js';
import { sanitizeRun } from '../server/rooms.js';
import { nextAction } from './solver.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const emit = (s, ev, d) => new Promise((r) => s.emit(ev, d, r));
const once = (s, ev, ms = 4000) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('zaman aşımı: ' + ev)), ms);
    s.once(ev, (d) => (clearTimeout(t), resolve(d)));
  });

async function boot(gameOptions = {}, dataFile = null) {
  const srv = await createServer({ port: 0, dataFile, gameOptions: { startDelayMs: 20, rateLimit: false, ...gameOptions } });
  const clients = [];
  const connect = async () => {
    const c = ioc(`http://localhost:${srv.port}`, { transports: ['websocket'], forceNew: true });
    clients.push(c);
    await once(c, 'connect');
    return c;
  };
  const cleanup = async () => {
    clients.forEach((c) => c.close());
    await srv.close();
  };
  return { srv, connect, cleanup };
}

test('oda sahibi yalnızken koparsa sonradan gelen oyuncu odanın sahibi olur', async () => {
  const { srv, connect, cleanup } = await boot({ hostGraceMs: 150 });
  try {
    const h = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const room = srv.rooms.rooms.get(r.code);
    h.close();
    await wait(30);
    // Bekleme süresi dolmadan gelen: önce sahip değildir, süre dolunca olur
    const b = await connect();
    const j = await emit(b, 'room:join', { code: r.code, name: 'Burak' });
    assert.equal(room.hostId, r.playerId, 'kısa kopmada sahiplik hemen geçmez');
    await wait(250);
    assert.equal(room.hostId, j.playerId);
    b.emit('game:start');
    await wait(60);
    assert.equal(room.phase, 'playing');
    room.abortGame();
    // Süre çoktan dolmuşken gelen ilk oyuncu hemen sahip olur
    b.close();
    await wait(250);
    const c = await connect();
    const k = await emit(c, 'room:join', { code: r.code, name: 'Cem' });
    assert.equal(room.hostId, k.playerId);
  } finally {
    await cleanup();
  }
});

test('kopan oyuncular yer kaplamaz; oda ancak 10 bağlı oyuncuyla dolar', async () => {
  const { srv, connect, cleanup } = await boot();
  try {
    const h = await connect();
    const r = await emit(h, 'room:create', { name: 'Ev sahibi' });
    const room = srv.rooms.rooms.get(r.code);
    let first;
    for (let i = 0; i < 12; i++) {
      const c = await connect();
      const j = await emit(c, 'room:join', { code: r.code, name: 'P' + i });
      assert.equal(j.ok, true, `${i}. katılma`);
      first ||= j.playerId;
      c.close();
      await wait(15);
    }
    assert.ok(room.players.size <= 10);
    assert.ok(!room.players.has(first), 'en uzun süredir kopuk olan çıkar');
    // Hepsi bağlıyken sınır gerçekten 10
    for (let i = 0; i < 9; i++) assert.equal((await emit(await connect(), 'room:join', { code: r.code, name: 'B' + i })).ok, true);
    assert.equal(room.connectedPlayers().length, 10);
    assert.deepEqual(await emit(await connect(), 'room:join', { code: r.code, name: 'Fazla' }), { ok: false, error: 'room_full' });
  } finally {
    await cleanup();
  }
});

test('imhacı koparsa sayaç durur, dönünce sürer; oda sahibinin duraklatması ayrı tutulur', async () => {
  const { srv, connect, cleanup } = await boot();
  try {
    const h = await connect();
    const d = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const j = await emit(d, 'room:join', { code: r.code, name: 'Burak' });
    const room = srv.rooms.rooms.get(r.code);
    h.emit('room:defuser', { playerId: j.playerId });
    h.emit('game:start');
    await once(h, 'game:init');
    await wait(60);
    const paused = once(h, 'game:paused');
    d.close();
    assert.deepEqual(await paused, { paused: true, reason: 'defuser' });
    const left = room.game.remainingMs();
    await wait(150);
    assert.equal(room.game.remainingMs(), left, 'sayaç akmaz');
    // Oda sahibi "Devam" dese de imhacı yokken oyun sürmez
    h.emit('game:pause', { paused: false });
    await wait(30);
    assert.equal(room.game.paused, true);
    // Oda sahibi de duraklattıysa imhacının dönmesi oyunu başlatmaz
    h.emit('game:pause', { paused: true });
    await wait(30);
    const back = await connect();
    const init = once(back, 'game:init');
    await emit(back, 'room:join', { code: r.code, token: j.token });
    assert.equal((await init).timer.pauseReason, 'host');
    h.emit('game:pause', { paused: false });
    await wait(40);
    assert.equal(room.game.paused, false);
    assert.ok(room.game.remainingMs() < left + 1);
  } finally {
    await cleanup();
  }
});

test('imhacı kopukken oda sahibi bombayı devreder; uzman kalmazsa kılavuz açılır ve rekor yazılmaz', async () => {
  const { srv, connect, cleanup } = await boot();
  try {
    const h = await connect();
    const d = await connect();
    const e = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const j = await emit(d, 'room:join', { code: r.code, name: 'Burak' });
    const k = await emit(e, 'room:join', { code: r.code, name: 'Cem' });
    const room = srv.rooms.rooms.get(r.code);
    h.emit('room:defuser', { playerId: j.playerId });
    h.emit('game:start');
    await once(e, 'game:init');
    await wait(60);
    h.emit('game:takeover', { playerId: k.playerId });
    await wait(40);
    assert.equal(room.gameDefuserId, j.playerId, 'imhacı bağlıyken devir olmaz');
    d.close();
    await wait(40);
    e.emit('game:takeover', { playerId: k.playerId });
    await wait(40);
    assert.equal(room.gameDefuserId, j.playerId, 'yalnızca oda sahibi devredebilir');
    const init = once(e, 'game:init');
    const hostInit = once(h, 'game:init');
    h.emit('game:takeover', { playerId: k.playerId });
    const i = await init;
    assert.equal(i.role, 'defuser');
    assert.equal(i.solo, false, 'uzman var: kılavuz imhacıya açılmaz');
    assert.equal((await hostInit).role, 'expert');
    assert.equal(room.game.paused, false, 'oyun sürer');
    // Yeni imhacı da koparsa: geriye yalnız oda sahibi kalır
    e.close();
    await wait(40);
    const solo = once(h, 'game:init');
    h.emit('game:takeover', { playerId: r.playerId });
    assert.equal((await solo).solo, true, 'uzman kalmadı: kılavuz açılır');
    for (const m of room.game.regularModules) m.solved = true;
    room.game.end('defused', 'solved');
    assert.equal(room.lastResult.rank, null);
    assert.deepEqual(room.publicState().records, {});
    // Eski imhacı uzman olarak dönebilir
    assert.equal(room.players.has(j.playerId), true);
  } finally {
    await cleanup();
  }
});

test('geri sayımda kopan imhacı: oyun duraklatılmış başlar', async () => {
  const { srv, connect, cleanup } = await boot({ startDelayMs: 120 });
  try {
    const h = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const room = srv.rooms.rooms.get(r.code);
    h.emit('game:start');
    await once(h, 'game:init');
    h.close();
    await wait(250);
    assert.equal(room.game.started, true);
    assert.equal(room.game.paused, true);
    assert.equal(room.game.remainingMs(), room.game.totalMs);
  } finally {
    await cleanup();
  }
});

test('sunucu yeniden başlayınca oda, oyuncular ve kampanya geri gelir', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bombe-'));
  const file = path.join(dir, 'records.json');
  try {
    const a = await boot({}, file);
    const h = await a.connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    h.emit('room:settings', { mode: 'campaign', title: 'Cuma ekibi' });
    h.emit('game:start');
    await once(h, 'game:init');
    const room = a.srv.rooms.rooms.get(r.code);
    room.campaign.run.stage = 5;
    room.campaign.run.lives = 2;
    const seed = room.campaign.run.seed;
    await a.cleanup();
    if (process.platform !== 'win32') assert.equal(fs.statSync(path.join(dir, 'rooms.json')).mode & 0o077, 0, 'jetonlu dosyayı başkası okuyamaz');

    const b = await boot({}, file);
    try {
      const again = await b.connect();
      const state = once(again, 'room:state');
      const j = await emit(again, 'room:join', { code: r.code, token: r.token });
      assert.equal(j.playerId, r.playerId, 'aynı oyuncu olarak döner');
      const s = await state;
      assert.equal(s.phase, 'lobby');
      assert.equal(s.hostId, r.playerId);
      assert.equal(s.settings.title, 'Cuma ekibi');
      assert.equal(s.campaign.run.seed, seed);
      assert.equal(s.campaign.run.stage, 5);
      assert.equal(s.campaign.run.lives, 2);
      assert.ok(!JSON.stringify(s).includes(r.token), 'jeton istemcilere gitmez');
    } finally {
      await b.cleanup();
    }
    // Bozuk dosya sunucuyu engellemez
    fs.writeFileSync(path.join(dir, 'rooms.json'), '[{"code":"XX"},{"code":"ABCD","players":[{}]}]');
    const c = await boot({}, file);
    assert.equal(c.srv.rooms.rooms.size, 0);
    await c.cleanup();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('kampanya yedeği: geçerli kayıt sürer, bozuk ya da abartılı kayıt reddedilir', async () => {
  const good = { seed: 1234, difficulty: 'normal', stage: 7, attempt: 1, lives: 2, maxLives: 3, score: 5400, history: [{ stage: 1, outcome: 'defused', score: 900 }] };
  assert.equal(sanitizeRun(good).stage, 7);
  for (const bad of [null, 'x', {}, { ...good, seed: 0 }, { ...good, seed: 1.5 }, { ...good, stage: 13 }, { ...good, lives: 9 }, { ...good, lives: 0 }, { ...good, difficulty: '__proto__' }]) assert.equal(sanitizeRun(bad), null);
  assert.equal(sanitizeRun({ ...good, maxLives: 99, score: 1e12 }).maxLives, 3);
  assert.equal(sanitizeRun({ ...good, score: 1e12 }).score, 200000);
  assert.deepEqual(sanitizeRun({ ...good, history: [{ stage: 99, outcome: 'defused' }, 5] }).history, []);

  const { srv, connect, cleanup } = await boot();
  try {
    const h = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const room = srv.rooms.rooms.get(r.code);
    h.emit('campaign:restore', good);
    await wait(30);
    assert.equal(room.settings.mode, 'campaign');
    h.emit('campaign:restore', { ...good, stage: 12 });
    await wait(30);
    assert.equal(room.campaign.run.stage, 7, 'süren kampanyanın üstüne yazılmaz');
    const init = once(h, 'game:init');
    h.emit('game:start');
    assert.equal((await init).campaign.stage, 7);
  } finally {
    await cleanup();
  }
});

test('alıştırma: çözülen soru yenilenir, hata patlatmaz, bitince lobiye dönülür', async () => {
  const { srv, connect, cleanup } = await boot();
  try {
    const h = await connect();
    const r = await emit(h, 'room:create', { name: 'Ayşe' });
    const room = srv.rooms.rooms.get(r.code);
    h.emit('room:settings', { mode: 'practice', practiceType: 'nope' });
    h.emit('room:settings', { practiceType: 'wires' });
    const init = once(h, 'game:init');
    h.emit('game:start');
    const d = await init;
    assert.equal(d.practice, true);
    assert.equal(d.solo, true, 'kılavuz yanda');
    assert.equal(d.modules.length, 1);
    await wait(60);
    const g = room.game;
    const m = g.modules[0];
    for (let i = 0; i < 6; i++) h.emit('game:action', { moduleId: m.id, action: { cut: m.state.wires.findIndex((w, k) => !w.cut && k !== m.state.solution) } });
    await wait(60);
    assert.ok(g.strikes >= 1);
    assert.equal(g.ended, false);
    assert.equal(g.rate, 1, 'sayaç hızlanmaz');
    const serial = g.edgework.serial;
    const next = once(h, 'game:practice');
    h.emit('game:action', { moduleId: m.id, action: nextAction('wires', m.state, g.edgework) });
    const n = await next;
    assert.equal(g.practiceSolved, 1);
    assert.notEqual(n.edgework.serial, serial, 'yeni kasa bilgileri');
    assert.equal(n.module.solved, false);
    const skipped = once(h, 'game:practice');
    h.emit('practice:next');
    await skipped;
    h.emit('game:abort');
    await wait(40);
    assert.equal(room.phase, 'lobby');
    assert.equal(room.team.games, 0, 'alıştırma istatistiğe girmez');
  } finally {
    await cleanup();
  }
});

test('alıştırma: her modül türü açılır, sürekli ilgi modülü devreye girer', async () => {
  const { Game } = await import('../server/game.js');
  const { practiceConfig } = await import('../shared/levels.js');
  const { ALL_TYPES, NEEDY_TYPES } = await import('../shared/modules/index.js');
  for (const type of ALL_TYPES) {
    const g = new Game({ config: practiceConfig(type), seed: 5 });
    assert.deepEqual(g.modules.map((m) => [m.type, m.slot]), [[type, 4]], type);
  }
  const g = new Game({ config: practiceConfig(NEEDY_TYPES[0]), seed: 5, startDelayMs: 0 });
  g.begin();
  try {
    assert.ok(g.modules[0].nextAt - Date.now() <= 2600, 'uzun beklenmez');
    g.modules[0].nextAt = 0;
    g.tick();
    assert.equal(g.modules[0].state.active, true);
  } finally {
    g.destroy();
  }
});

test('ana sayfa: önizleme etiketleri, sıkıştırma ve uygulama bildirimi', async () => {
  const { srv, cleanup } = await boot();
  const base = `http://localhost:${srv.port}`;
  try {
    const html = await fetch(`${base}/?room=abcd`).then((r) => r.text());
    assert.match(html, /og:title" content="BOMBE · ABCD odasına katıl"/);
    assert.match(html, new RegExp(`og:image" content="${base}/img/og.png"`));
    assert.ok(!html.includes('{{'));
    const evil = await fetch(`${base}/?room="><script>alert(1)</script>`).then((r) => r.text());
    assert.ok(!evil.includes('alert(1)'));
    const css = await fetch(`${base}/css/modules.css`, { headers: { 'Accept-Encoding': 'gzip' } });
    assert.equal(css.headers.get('content-encoding'), 'gzip');
    assert.equal(css.headers.get('cache-control'), 'no-cache');
    const man = await fetch(`${base}/manifest.webmanifest`);
    assert.match(man.headers.get('content-type'), /manifest\+json/);
    for (const { src } of (await man.json()).icons) assert.equal((await fetch(base + src)).status, 200, src);
    for (const [, href] of html.matchAll(/href="(\/css\/[^"]+)"/g)) assert.equal((await fetch(base + href)).status, 200, href);
  } finally {
    await cleanup();
  }
});

test('site adresi: PUBLIC_URL ve Render adresi önce gelir, bozuk Host başlığı kullanılmaz', async () => {
  const { siteOrigin } = await import('../server/page.js');
  const req = (host) => ({ protocol: 'https', get: () => host });
  assert.equal(siteOrigin(req('a.b'), { PUBLIC_URL: 'https://oyun.example/' }), 'https://oyun.example');
  assert.equal(siteOrigin(req('a.b'), { RENDER_EXTERNAL_URL: 'https://x.onrender.com' }), 'https://x.onrender.com');
  assert.equal(siteOrigin(req('a.b:3000'), {}), 'https://a.b:3000');
  assert.equal(siteOrigin(req('a"><x'), {}), '');
});
