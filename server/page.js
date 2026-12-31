// Ana sayfa: bağlantı önizlemesi için adres, başlık ve açıklama istek anında yazılır.
// (Discord ve WhatsApp önizleme görselinin tam adresini ister; site adresi barındırmaya göre değişir.)

import fs from 'fs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HOST = /^[a-z0-9.-]+(:\d{1,5})?$|^\[[0-9a-f:]+\](:\d{1,5})?$/i;

/** Sitenin dışarıdan görünen adresi. Render bunu RENDER_EXTERNAL_URL ile kendisi verir. */
export function siteOrigin(req, env = process.env) {
  const fixed = env.PUBLIC_URL || env.RENDER_EXTERNAL_URL;
  if (fixed) return fixed.replace(/\/+$/, '');
  const host = req.get('host') || '';
  return HOST.test(host) ? `${req.protocol}://${host}` : '';
}

export function pageRenderer(file) {
  const template = fs.readFileSync(file, 'utf8');
  return (req, res) => {
    const origin = siteOrigin(req);
    const code = typeof req.query.room === 'string' && /^[a-z]{4}$/i.test(req.query.room) ? req.query.room.toUpperCase() : null;
    const values = {
      origin,
      url: code ? `${origin}/?room=${code}` : `${origin}/`,
      title: code ? `BOMBE · ${code} odasına katıl` : 'BOMBE · Bomba imha oyunu',
      description: code
        ? 'Bir arkadaşın seni bomba imhasına çağırıyor. Biri bombayı görür, diğerleri nasıl söküleceğini bilir.'
        : 'Arkadaşlarınla tarayıcıda oyna. Biri bombayı görür, diğerleri nasıl söküleceğini bilir.',
    };
    res.setHeader('Cache-Control', 'no-cache');
    res.type('html').send(template.replace(/\{\{(\w+)\}\}/g, (_, k) => esc(values[k] ?? '')));
  };
}
