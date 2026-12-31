// Tek bir bomba turunu yönetir: modülleri üretir, sayaç, hatalar, sürekli ilgi isteyen modüller,
// rastgele olaylar. Tüm çözümler burada kalır; imhacıya sadece görünen durum gönderilir.

import { MODULES, NEEDY_TIMING, HEAVY_TYPES } from '../shared/modules/index.js';
import { createRng, randomSeed } from '../shared/rng.js';
import { generateEdgework } from '../shared/edgework.js';
import { scoreFor } from '../shared/levels.js';

export const EVENT_TYPES = ['blackout', 'shake', 'alarm', 'glitch', 'surge'];
export const EVENT_DURATION = { blackout: 9000, shake: 2600, alarm: 9000, glitch: 7000, surge: 6000 };
export const START_DELAY_MS = 3000;
const TICK_MS = 200;
const TIMER_SYNC_MS = 1000;
const STRIKE_SPEEDUP = 0.25; // her hata sayacı bu oranda hızlandırır (kampanya koşulu değiştirebilir)
const DISPLAY_TOLERANCE_MS = 2500;
const TIMER_SLOT = 1; // ön yüz, üst orta
export const SLOT_COUNT = 12;
// Ön yüz: 0 1 2 / 3 4 5 (1 = sayaç). Sayaca bitişik yuvalar önce.
const FRONT_NEAR_TIMER = [0, 2, 4];
const FRONT_OTHER = [3, 5];
export const FRONT_ONLY = ['rhythm'];
const PRACTICE_SLOT = 4; // alıştırma modülü sayacın hemen altında durur
const PRACTICE_NEXT_MS = 1400; // çözülen soru bu kadar sonra yenisiyle değişir
const PRACTICE_NEEDY = { firstDelay: [1500, 2500], delay: [2500, 4000] };

export class Game {
  /**
   * @param {object} opts
   * @param {object} opts.config  bombConfig() çıktısı
   * @param {string} opts.lang    bomba dili (kelime modülleri)
   * @param {object} opts.hooks   { toDefuser(ev, data), toAll(ev, data), onEnd(result) }
   */
  constructor({ config, lang = 'tr', seed = randomSeed(), hooks = {}, startDelayMs = START_DELAY_MS }) {
    this.config = config;
    this.lang = lang;
    this.seed = seed;
    this.hooks = hooks;
    this.startDelayMs = startDelayMs;
    this.practice = !!config.practice; // alıştırma: tek modül, hata bombayı patlatmaz
    this.practiceSolved = 0;
    this.rng = createRng(seed);
    this.edgework = generateEdgework(this.rng);
    this.modules = this.buildModules();
    this.totalMs = config.time * 1000;
    this.maxStrikes = config.strikes;
    this.strikes = 0;
    this.baseRate = config.timerRate || 1; // kampanya koşulu: hızlı sayaç
    this.rate = this.baseRate;
    this.strikeSpeedup = config.strikeSpeedup ?? STRIKE_SPEEDUP; // kampanya koşulu: hassas devre
    this.solveBonusMs = config.solveBonusMs || 0; // kampanya koşulu: çözülen modül sayaca süre ekler
    this.eventTypes = config.eventTypes?.length ? config.eventTypes : EVENT_TYPES;
    this.eventGap = (ms) => Math.round(ms / (config.eventRate || 1));
    this.elapsed = 0;
    this.lastTick = null;
    this.started = false;
    this.ended = false;
    this.result = null;
    this.createdAt = Date.now();
    this.startedAt = null;
    this.lastSync = 0;
    this.nextEventAt = Infinity;
    this.interval = null;
    this.startTimeout = null;
    this.pauseReasons = new Set(); // 'host' (oda sahibi) | 'defuser' (imhacının bağlantısı koptu)
    this.paused = false;
    this.pausedAt = 0;
  }

  buildModules() {
    const { rng, config } = this;
    // Çeşitlilik: havuzdaki her modül bir kez çıkmadan hiçbiri ikinci kez çıkmaz
    const fill = (pool, n, used) => {
      const out = rng.shuffle(pool.filter((t) => !used.includes(t)));
      while (out.length < n && pool.length) out.push(...rng.shuffle(pool));
      return out.slice(0, n);
    };
    // Seviyenin yeni tanıttığı modüller bombada mutlaka bulunsun
    const introOf = (pool, n) => rng.shuffle((config.introduces || []).filter((t) => pool.includes(t))).slice(0, n);
    const pick = (pool, n) => {
      const intro = introOf(pool, n);
      return [...intro, ...fill(pool, n - intro.length, intro)];
    };
    // Ağır bulmacalar dengeli dağılsın: config.heavy tam sayıyı, config.heavyMax üst sınırı verir.
    // Havuz sınırı doldurmaya yetmiyorsa (oda sahibi yalnızca ağır modül seçtiyse) sınır aşılır.
    const pickRegular = (pool, n) => {
      const limit = config.heavy ?? config.heavyMax;
      if (limit === undefined) return pick(pool, n);
      const out = introOf(pool, n);
      const isHeavy = (t) => HEAVY_TYPES.includes(t);
      const rest = rng.shuffle(pool.filter((t) => !out.includes(t)));
      const room = Math.max(0, limit - out.filter(isHeavy).length);
      const heavies = rest.filter(isHeavy);
      const lights = rest.filter((t) => !isHeavy(t));
      const first = config.heavy !== undefined ? [...heavies.slice(0, room), ...lights] : rest.filter((t) => !isHeavy(t) || heavies.indexOf(t) < room);
      const order = [...first, ...rest.filter((t) => !first.includes(t))];
      out.push(...order.slice(0, n - out.length));
      while (out.length < n && pool.length) out.push(...rng.shuffle(pool).slice(0, n - out.length));
      return out;
    };
    const types = [
      ...pickRegular(config.pool, config.regular).map((t) => ({ type: t, needy: false })),
      ...pick(config.needyPool || [], config.needy).map((t) => ({ type: t, needy: true })),
    ];
    // Ritim sayaca bakarak çözülür: sayacın olduğu ön yüze, mümkünse hemen yanına/altına koy
    const free = rng.shuffle([...Array(SLOT_COUNT).keys()].filter((s) => s !== TIMER_SLOT));
    const nearTimer = [...rng.shuffle(FRONT_NEAR_TIMER), ...rng.shuffle(FRONT_OTHER)];
    const slotOf = types.map((t) => {
      if (!FRONT_ONLY.includes(t.type)) return null;
      const s = nearTimer.find((x) => free.includes(x));
      if (s === undefined) return null;
      free.splice(free.indexOf(s), 1);
      return s;
    });
    const slots = this.practice ? [PRACTICE_SLOT] : slotOf.map((s) => (s === null ? free.shift() : s));
    return types.map((t, i) => ({
      id: 'm' + i,
      type: t.type,
      needy: t.needy,
      slot: slots[i],
      state: MODULES[t.type].generate(rng, this.edgework, this.lang),
      solved: false,
      solvedAt: null,
      strikes: 0,
      nextAt: 0,
      activeUntil: 0,
    }));
  }

  get regularModules() {
    return this.modules.filter((m) => !m.needy);
  }

  get solvedCount() {
    return this.regularModules.filter((m) => m.solved).length;
  }

  // --- Zaman ---

  advance() {
    const t = Date.now();
    if (this.started && !this.ended && !this.paused && this.lastTick !== null) this.elapsed += (t - this.lastTick) * this.rate;
    this.lastTick = t;
  }

  remainingMs() {
    this.advance();
    return Math.max(0, this.totalMs - this.elapsed);
  }

  timerPayload() {
    return {
      remainingMs: this.remainingMs(),
      rate: this.started && !this.ended && !this.paused ? this.rate : 0,
      paused: this.paused,
      pauseReason: this.pauseReason,
      strikes: this.strikes,
      maxStrikes: this.maxStrikes,
      solved: this.solvedCount,
      total: this.regularModules.length,
    };
  }

  syncTimer() {
    this.lastSync = Date.now();
    this.hooks.toAll?.('game:timer', this.timerPayload());
  }

  // --- Yaşam döngüsü ---

  start() {
    this.startTimeout = setTimeout(() => this.begin(), this.startDelayMs);
  }

  begin() {
    if (this.ended) return;
    const now = Date.now();
    this.started = true;
    this.startedAt = now;
    this.lastTick = now;
    for (const m of this.modules) {
      if (m.needy) m.nextAt = now + this.rng.int(...(this.practice ? PRACTICE_NEEDY : NEEDY_TIMING).firstDelay);
    }
    if (this.config.events) this.nextEventAt = now + this.eventGap(this.rng.int(30000, 55000));
    // İmhacı geri sayım sırasında koptuysa oyun duraklatılmış başlar
    if (this.pauseReasons.size) {
      this.paused = true;
      this.pausedAt = now;
      this.emitPaused();
    }
    this.syncTimer();
    this.interval = setInterval(() => {
      try {
        this.tick();
      } catch (err) {
        console.error('[sayaç hatası]', err?.stack || err);
      }
    }, TICK_MS);
  }

  activeFor(m) {
    return MODULES[m.type].activeFor || NEEDY_TIMING.activeFor;
  }

  get pauseReason() {
    if (!this.paused) return null;
    return this.pauseReasons.has('defuser') ? 'defuser' : 'host';
  }

  emitPaused() {
    this.hooks.toAll?.('game:paused', { paused: this.paused, reason: this.pauseReason });
  }

  /**
   * Duraklatma: sayaç, sürekli ilgi modülleri ve olaylar donar. Oda sahibi duraklatabilir ya da
   * imhacının bağlantısı koptuğu için durabilir; bütün sebepler kalkınca oyun sürer.
   */
  setPaused(on, reason = 'host') {
    if (this.ended || this.pauseReasons.has(reason) === on) return;
    if (!this.started && reason === 'host') return;
    const before = this.pauseReason;
    if (on) this.pauseReasons.add(reason);
    else this.pauseReasons.delete(reason);
    if (!this.started) return; // begin() uygular
    const paused = this.pauseReasons.size > 0;
    if (paused === this.paused) {
      if (this.pauseReason !== before) this.emitPaused();
      return;
    }
    this.advance();
    if (paused) {
      this.paused = true;
      this.pausedAt = Date.now();
    } else {
      const d = Date.now() - this.pausedAt;
      for (const m of this.modules) {
        m.nextAt += d;
        m.activeUntil += d;
      }
      this.nextEventAt += d;
      this.paused = false;
      this.lastTick = Date.now();
      for (const m of this.modules) if (m.needy && m.state.active) this.emitModule(m);
    }
    this.emitPaused();
    this.syncTimer();
  }

  tick() {
    if (this.ended || !this.started || this.paused) return;
    const now = Date.now();
    if (this.remainingMs() <= 0) {
      this.end('exploded', 'time');
      return;
    }
    for (const m of this.modules) {
      if (!m.needy) continue;
      if (!m.state.active && now >= m.nextAt) {
        MODULES[m.type].activate(m.state, this.rng, this.edgework, this.lang);
        m.activeUntil = now + this.activeFor(m);
        this.emitModule(m);
        // Uzmanlar da bilsin: hangi sürekli ilgi modülü devreye girdi
        this.hooks.toAll?.('game:needy', { moduleId: m.id, type: m.type, activeMs: this.activeFor(m) });
      } else if (m.state.active && now >= m.activeUntil) {
        this.deactivateNeedy(m);
        this.emitModule(m);
        this.strike(m);
        if (this.ended) return;
      }
    }
    if (now >= this.nextEventAt) {
      this.fireEvent(this.rng.pick(this.eventTypes));
      this.nextEventAt = now + this.eventGap(this.rng.int(35000, 70000));
    }
    if (now - this.lastSync >= TIMER_SYNC_MS) this.syncTimer();
  }

  fireEvent(type) {
    const ev = { type, duration: EVENT_DURATION[type] };
    if (type === 'surge') {
      // Elektrik dalgalanması: çözülmemiş bir modülün ekranı bir süre karıncalanır
      const open = this.regularModules.filter((m) => !m.solved);
      if (!open.length) return;
      ev.moduleId = this.rng.pick(open).id;
    }
    this.hooks.toAll?.('game:event', ev);
  }

  deactivateNeedy(m) {
    m.state.active = false;
    m.nextAt = Date.now() + this.rng.int(...(this.practice ? PRACTICE_NEEDY : NEEDY_TIMING).delay);
  }

  strike(m) {
    this.advance();
    this.strikes++;
    if (m) m.strikes++;
    if (!this.practice) this.rate = this.baseRate * (1 + this.strikeSpeedup * this.strikes);
    this.hooks.toAll?.('game:strike', { moduleId: m ? m.id : null, type: m ? m.type : null, strikes: this.strikes, maxStrikes: this.maxStrikes });
    if (this.practice) return;
    if (this.strikes >= this.maxStrikes) {
      this.end('exploded', 'strikes');
      return;
    }
    this.syncTimer();
  }

  /** İmhacının bir modüle yaptığı hareket */
  handleAction(moduleId, action, displayedRemainingMs) {
    if (this.ended || !this.started || this.paused) return;
    const m = this.modules.find((x) => x.id === moduleId);
    if (!m || m.solved || !action || typeof action !== 'object') return;
    const def = MODULES[m.type];
    const serverRem = this.remainingMs();
    let shown = Number(displayedRemainingMs);
    if (!Number.isFinite(shown) || Math.abs(shown - serverRem) > DISPLAY_TOLERANCE_MS) shown = serverRem;
    let res;
    try {
      res = def.action(m.state, action, {
        edgework: this.edgework,
        rng: this.rng,
        lang: this.lang,
        displayedRemainingMs: shown,
        needyProgress: m.needy && m.state.active ? 1 - Math.max(0, m.activeUntil - Date.now()) / this.activeFor(m) : 0,
      }) || {};
    } catch (err) {
      // Bozuk bir hamle modülü ya da sunucuyu düşürmesin
      console.error(`[modül hatası] ${m.type}:`, err?.message || err);
      return;
    }

    if (m.needy) {
      if (res.deactivate) this.deactivateNeedy(m);
      if (res.deactivate || res.changed) this.emitModule(m);
      if (res.strike) this.strike(m);
      else if (this.practice && res.deactivate) {
        this.practiceSolved++;
        this.hooks.toAll?.('game:solved', { moduleId: m.id, type: m.type, solved: this.practiceSolved, total: 0 });
      }
      if (this.practice && res.deactivate) this.nextPractice(m);
      return;
    }
    if (res.solved) {
      m.solved = true;
      m.solvedAt = Date.now() - this.startedAt;
      if (this.solveBonusMs) {
        this.advance();
        this.elapsed = Math.max(0, this.elapsed - this.solveBonusMs);
        this.syncTimer();
      }
    }
    if (res.changed || res.solved) this.emitModule(m);
    if (res.strike) {
      this.strike(m);
      if (this.ended) return;
    }
    if (res.solved && this.practice) {
      this.practiceSolved++;
      this.hooks.toAll?.('game:solved', { moduleId: m.id, type: m.type, solved: this.practiceSolved, total: 0 });
      this.practiceTimer = setTimeout(() => this.nextPractice(m), PRACTICE_NEXT_MS);
      return;
    }
    if (res.solved) {
      this.hooks.toAll?.('game:solved', { moduleId: m.id, type: m.type, solved: this.solvedCount, total: this.regularModules.length });
      if (this.regularModules.every((x) => x.solved)) this.end('defused', 'solved');
    }
  }

  /** Alıştırma: yeni kasa bilgileri ve aynı türden yeni bir soru */
  nextPractice(m = this.modules[0]) {
    if (!this.practice || this.ended) return;
    clearTimeout(this.practiceTimer);
    this.edgework = generateEdgework(this.rng);
    if (!m.needy) {
      m.state = MODULES[m.type].generate(this.rng, this.edgework, this.lang);
      m.solved = false;
      m.solvedAt = null;
    }
    this.hooks.toDefuser?.('game:practice', { edgework: this.edgeworkView(), module: this.moduleView(m) });
  }

  end(outcome, reason) {
    if (this.ended) return;
    const remaining = this.remainingMs();
    this.ended = true;
    clearInterval(this.interval);
    clearTimeout(this.startTimeout);
    clearTimeout(this.practiceTimer);
    this.result = {
      id: `${this.createdAt}-${this.seed}`, // istemci aynı sonucu istatistiğe iki kez yazmasın
      outcome, // 'defused' | 'exploded' | 'aborted'
      reason, // 'solved' | 'time' | 'strikes' | 'aborted'
      remainingMs: remaining,
      timeUsedMs: this.startedAt ? Date.now() - this.startedAt : 0,
      strikes: this.strikes,
      maxStrikes: this.maxStrikes,
      solved: this.solvedCount,
      total: this.regularModules.length,
      levelId: this.config.levelId,
      recordId: this.config.recordId ?? this.config.levelId, // rekor tablosu anahtarı (tek kişilik: solo-<zorluk>)
      modules: this.modules.map((m) => ({ type: m.type, needy: m.needy, solvedAtMs: m.solvedAt, strikes: m.strikes })),
    };
    this.result.score = scoreFor(this.result);
    this.hooks.toAll?.('game:timer', this.timerPayload());
    this.hooks.onEnd?.(this.result);
  }

  destroy() {
    clearInterval(this.interval);
    clearTimeout(this.startTimeout);
    clearTimeout(this.practiceTimer);
    this.ended = true;
  }

  // --- Görünümler ---

  moduleView(m) {
    const now = this.paused ? this.pausedAt : Date.now();
    return {
      id: m.id,
      type: m.type,
      needy: m.needy,
      slot: m.slot,
      solved: m.solved,
      view: MODULES[m.type].view(m.state, this.edgework),
      needyRemainingMs: m.needy && m.state.active ? Math.max(0, m.activeUntil - now) : null,
    };
  }

  /** Kasanın imhacıya giden görünümü */
  edgeworkView() {
    const { serial, batteryHolders, indicators, portPlates, layout } = this.edgework;
    return { serial, batteryHolders, indicators, portPlates, layout };
  }

  emitModule(m) {
    this.hooks.toDefuser?.('game:module', this.moduleView(m));
  }

  /** Oyuna giren / yeniden bağlanan oyuncuya gönderilen başlangıç paketi */
  initPayload(role, extra = {}) {
    const base = {
      role,
      lang: this.lang,
      timer: this.timerPayload(),
      startsInMs: this.started ? 0 : Math.max(0, this.createdAt + this.startDelayMs - Date.now()),
      ended: this.ended,
      ...extra,
    };
    if (role !== 'defuser') return base;
    return {
      ...base,
      timerSlot: TIMER_SLOT,
      edgework: this.edgeworkView(),
      modules: this.modules.map((m) => this.moduleView(m)),
    };
  }
}
