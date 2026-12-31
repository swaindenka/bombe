// Tarayıcı testlerinin sunucusu: diske yazmaz, geri sayım ve bekleme süreleri kısadır.
import { createServer } from '../server/index.js';

await createServer({ port: Number(process.env.PORT) || 4173, dataFile: null, gameOptions: { startDelayMs: 300, hostGraceMs: 800, rateLimit: false } });
