// BOMBE sunucusu: statik dosyaları sunar ve Socket.IO ile odaları yönetir.

import compression from 'compression';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { RoomManager } from './rooms.js';
import { Leaderboard } from './leaderboard.js';
import { RoomStore } from './store.js';
import { pageRenderer } from './page.js';
import { VERSION } from '../shared/version.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function createServer({ port = 3000, dataFile, gameOptions } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // barındırma vekilinin arkasında https adresi doğru görünsün
  app.use(compression());
  // Temel güvenlik başlıkları (dış kaynak: yalnızca Google Fonts)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });
  app.get('/health', (_req, res) => res.json({ ok: true, version: VERSION }));
  app.get(['/', '/index.html'], pageRenderer(path.join(ROOT, 'public', 'index.html')));
  // no-cache: tarayıcı dosyayı saklar ama her açılışta ETag ile sorar. Böylece sunucu
  // güncellenince eski JS dosyaları kullanılmaz (değişmeyen dosyalar için sadece 304 döner).
  const statics = { etag: true, lastModified: true, setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache') };
  app.use('/shared', express.static(path.join(ROOT, 'shared'), statics));
  app.use(express.static(path.join(ROOT, 'public'), statics));

  const server = http.createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 64 * 1024 });
  const records = dataFile === undefined ? path.join(ROOT, 'data', 'records.json') : dataFile;
  const leaderboard = new Leaderboard(records);
  // Odalar rekorlarla aynı klasörde durur
  const store = new RoomStore(records && path.join(path.dirname(records), 'rooms.json'));
  const rooms = new RoomManager(io, leaderboard, gameOptions, store);

  return new Promise((resolve) => {
    server.listen(port, () => {
      const close = () =>
        new Promise((r) => {
          rooms.close();
          leaderboard.flush();
          io.close();
          server.close(() => r());
        });
      resolve({ server, io, rooms, port: server.address().port, close });
    });
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const dataFile = process.env.DATA_FILE || (process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'records.json') : undefined);
  createServer({ port, dataFile }).then(({ port: p, close }) => {
    console.log(`BOMBE v${VERSION} çalışıyor: http://localhost:${p}`);
    // Barındırma servisi yeniden başlatırken rekorlar ve odalar kaybolmasın
    let closing = false;
    const shutdown = (sig) => {
      if (closing) return;
      closing = true;
      console.log(`${sig} alındı, kapanıyor…`);
      close().then(() => process.exit(0));
      setTimeout(() => process.exit(0), 3000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  });
}
