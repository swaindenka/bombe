// Odaların diske kaydı: sunucu yeniden başlayınca lobiler, takım puanları ve kampanya ilerlemesi
// geri gelir. Süren bomba saklanmaz; oda lobiye döner. (Render'ın ücretsiz planında disk her
// başlatmada silinir; orada kampanyayı oda sahibinin tarayıcısındaki yedek kurtarır.)

import fs from 'fs';
import path from 'path';

export class RoomStore {
  constructor(file, delayMs = 1000) {
    this.file = file;
    this.delayMs = delayMs;
    this.timer = null;
  }

  load() {
    if (!this.file) return [];
    try {
      const list = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  /** snapshot(): kaydedilecek odalar. Art arda gelen değişiklikler tek yazmada toplanır. */
  schedule(snapshot) {
    if (!this.file || this.timer) return;
    this.timer = setTimeout(() => this.write(snapshot()), this.delayMs);
    this.timer.unref?.();
  }

  write(rooms) {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.file) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      // Dosyada oyuncuların odaya dönüş jetonları var: yalnızca sunucu kullanıcısı okuyabilsin
      fs.writeFileSync(tmp, JSON.stringify(rooms), { mode: 0o600 });
      fs.renameSync(tmp, this.file);
    } catch (err) {
      console.error('Odalar kaydedilemedi:', err.message);
    }
  }
}
