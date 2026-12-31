// Uzman ekranı: kılavuz + ortak not defteri + küçük durum göstergesi.

import { t, moduleName } from './i18n.js';
import { esc, formatTime, toast } from './dom.js';
import { sound } from './audio.js';
import { manualHTML, bindManual } from './manual.js';
import { notesHTML, NotesPanel } from './notes.js';
import { barControls, setHostControls, handleBarControl, countdownOverlay, pauseOverlayHTML, renderPauseCard, setPauseButton, levelChip, campaignIntroHTML } from './ui.js';

export class ExpertView {
  constructor(root, init, { timer, room, me }) {
    this.root = root;
    this.init = init;
    this.timer = timer;
    this.room = room;
    this.me = me;
    this.isHost = room?.hostId === me;
    this.practice = !!init.practice;
    this.showTimer = !!init.expertsSeeTimer;
    this.strikes = init.timer.strikes;
    this.maxStrikes = init.timer.maxStrikes;
    this.solved = init.practice ? init.practiceSolved || 0 : init.timer.solved;
    this.total = init.timer.total;
    this.timeouts = [];
    this.ended = !!init.ended;
    this.paused = !!init.timer.paused;
    this.render();
    this.disposeManual = bindManual(this.root.querySelector('#manualWrap'));
    if (this.practice) this.disposeManual.go(init.practiceType);
    this.notes = new NotesPanel(this.root.querySelector('#notes'), init.notes || {});
    this.onClick = (e) => {
      const b = e.target.closest('[data-ctl]');
      if (!b) return;
      if (b.dataset.ctl === 'notes') this.root.querySelector('.game-expert').classList.toggle('notes-open');
      else handleBarControl(b.dataset.ctl, b);
    };
    this.root.addEventListener('click', this.onClick);
    if (this.paused) this.onPaused({ paused: true, reason: init.timer.pauseReason }, true);
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
    this.stopCountdown = countdownOverlay(this.root.querySelector('#countdown'), init.startsInMs, () => {
      if (!this.ended && !this.paused) sound.startMusic();
    }, campaignIntroHTML(init));
  }

  render() {
    const wide = window.innerWidth >= 1180;
    this.root.innerHTML = `
      <div class="game game-expert ${wide ? 'notes-open' : ''}">
        <header class="game-bar">
          <div class="bar-left"><span class="role-badge r-expert">📖 ${t('youAreExpert')}</span>${levelChip(this.init)}<span class="bar-note">${esc(t('defuserIs', { name: this.init.defuserName }))}</span></div>
          <div class="bar-mid">
            <span class="hud hud-strikes" id="hudStrikes" title="${t('strikesLabel')}"></span>
            <span class="hud hud-solved" id="hudSolved"></span>
            <span class="hud hud-timer lcd ${this.showTimer ? '' : 'hidden-timer'}" id="hudTimer" title="${this.showTimer ? '' : t('timerHidden')}">${this.showTimer ? '' : '⏱ ??:??'}</span>
          </div>
          <div class="bar-right"><button class="btn btn-small" data-ctl="notes">📝 ${t('notesTitle')}</button>${barControls(this.isHost, { paused: this.paused, practice: this.practice })}</div>
        </header>
        <div class="expert-body">
          <div class="manual-wrap" id="manualWrap">${this.manualMarkup()}</div>
          ${notesHTML(this.init.notes)}
        </div>
        <div class="fx-flash" id="fxFlash"></div>
        ${pauseOverlayHTML()}
        <div class="countdown" id="countdown"></div>
      </div>`;
    this.updateHud();
  }

  manualMarkup() {
    return manualHTML({ contentLang: this.init.lang, manual: this.init.manual, scrambled: this.init.scrambledManual });
  }

  /** Bağlantısı kopan bir uzmanın sayfaları bize açıldı: kılavuzu yerinde yenile */
  onManual({ manual, released = [], by }) {
    const wrap = this.root.querySelector('#manualWrap');
    if (!wrap || !manual) return;
    const scroll = wrap.scrollTop;
    this.init.manual = manual;
    this.disposeManual?.();
    wrap.innerHTML = this.manualMarkup();
    this.disposeManual = bindManual(wrap);
    wrap.scrollTop = scroll;
    if (released.length) toast(`📖 ${t('pagesReleased', { name: by, pages: released.map((x) => moduleName(x)).join(', ') })}`, 'warn', 5000);
  }

  updateHud() {
    const s = this.root.querySelector('#hudStrikes');
    if (this.practice) {
      if (s) s.innerHTML = `<b class="hit">✕ ${this.strikes}</b>`;
      this.root.querySelector('#hudSolved').textContent = `✓ ${this.solved}`;
      return;
    }
    if (s) {
      let html = `<small>${t('strikesLabel')}</small>`;
      for (let i = 0; i < this.maxStrikes; i++) html += `<b class="${i < this.strikes ? 'hit' : ''}">✕</b>`;
      s.innerHTML = html;
    }
    const v = this.root.querySelector('#hudSolved');
    if (v) v.innerHTML = `<span class="solved-bar"><i style="width:${this.total ? (this.solved / this.total) * 100 : 0}%"></i></span>${t('solvedCount', { n: this.solved, total: this.total })}`;
  }

  frame() {
    if (this.showTimer) {
      const el = this.root.querySelector('#hudTimer');
      const rem = this.timer.value();
      if (el) {
        el.textContent = formatTime(rem);
        el.classList.toggle('low', rem < 60000);
      }
      sound.setIntensity(1 - rem / 150000);
    } else {
      // Süre bilinmiyor: gerilim çözülen modül oranıyla artar
      sound.setIntensity(this.total ? 0.25 + (this.solved / this.total) * 0.5 : 0.3);
    }
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Oda bilgisi değişti (ör. oda sahibi başkasına geçti) */
  onRoom(room, me) {
    const isHost = room.hostId === me;
    this.room = room;
    this.me = me;
    if (isHost !== this.isHost) {
      this.isHost = isHost;
      setHostControls(this.root, isHost, { paused: this.paused, practice: this.practice });
    }
    if (this.paused) renderPauseCard(this.root, { reason: this.pauseReason, room, me });
  }

  onTimer(tp) {
    if (this.practice) return;
    this.strikes = tp.strikes;
    this.solved = tp.solved;
    this.total = tp.total;
    this.updateHud();
  }

  onStrike(s) {
    this.strikes = s.strikes;
    if (!this.practice) sound.setStrikes(s.strikes);
    this.updateHud();
    sound.strike();
    toast(`✕ ${t('strikeToast')}${s.type ? ' · ' + moduleName(s.type) : ''}`, 'danger', 2200);
    this.pulse('#fxFlash', 'on', 450);
  }

  onSolved(s) {
    this.solved = s.solved;
    this.total = s.total;
    this.updateHud();
    sound.solve();
    if (s.type) toast(`✓ ${t('solvedToast', { name: moduleName(s.type) })}`, 'ok', 2000);
  }

  /** Sürekli ilgi modülü devreye girdi: haber ver, kılavuzdaki sayfasını işaretle */
  onNeedy(n) {
    sound.needyWarn();
    toast(`⏱ ${t('needyToast', { name: moduleName(n.type) })}`, 'warn', 3500);
    const a = this.root.querySelector(`.manual-toc a[data-page="${n.type}"]`);
    if (a) {
      a.classList.remove('needy-ping');
      void a.offsetWidth;
      a.classList.add('needy-ping');
      this.timeouts.push(setTimeout(() => a.classList.remove('needy-ping'), Math.min(n.activeMs || 30000, 30000)));
    }
  }

  onNotes(n) {
    this.notes?.apply(n);
  }

  onPaused({ paused, reason }, silent = false) {
    const changed = paused !== this.paused || silent;
    this.paused = paused;
    this.pauseReason = reason;
    if (paused) renderPauseCard(this.root, { reason, room: this.room, me: this.me });
    if (!changed) return; // yalnızca sebep değişti
    this.root.querySelector('#pauseOverlay')?.classList.toggle('on', paused);
    setPauseButton(this.root, paused);
    if (silent) return;
    sound.pause(paused);
    if (paused) sound.stopMusic();
    else if (!this.ended) sound.startMusic();
  }

  onEvent(ev) {
    toast('⚡ ' + t('ev_' + ev.type), 'warn');
    if (ev.type === 'glitch') {
      sound.glitch(ev.duration);
      this.pulse('#manualWrap', 'glitch', ev.duration);
    }
  }

  onEnd(result) {
    this.ended = true;
    this.root.querySelector('#pauseOverlay')?.classList.remove('on');
    if (result.outcome === 'exploded') {
      sound.stopMusic(true);
      sound.explode();
    } else {
      sound.stopMusic();
      if (result.outcome === 'defused') sound.win();
    }
  }

  pulse(sel, cls, ms) {
    const el = this.root.querySelector(sel);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    this.timeouts.push(setTimeout(() => el.classList.remove(cls), ms));
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.stopCountdown?.();
    this.timeouts.forEach(clearTimeout);
    this.disposeManual?.();
    this.notes?.destroy();
    this.root.removeEventListener('click', this.onClick);
    sound.stopMusic();
  }
}
