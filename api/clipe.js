// Central da TATO: gera clipes curtos de vídeo pela Fifth Nine (modelo de vídeo MiniMax H3).
// Variáveis na Vercel:
//   FIFTHNINE_KEY  chave da API da Fifth Nine (criada pelo Miguel no console deles)
//   ADM_PASS / ADM_KEY  as mesmas da Central (só quem entrou com a senha usa)
// Rotas:
//   POST /api/clipe {prompt, seconds, size, audio}  -> cria o job, devolve {id, status}
//   GET  /api/clipe?id=...                          -> status do job
//   GET  /api/clipe?id=...&mp4=1                    -> baixa o MP4 (expira 1 h depois de pronto)
const crypto = require('crypto');
const { Readable } = require('stream');
const API = 'https://api.fifthnine.com/v1/videos';
const SIZES = ['640x1152', '768x1344', '480x864', '1152x640', '864x864', '1024x1024'];

function sign(exp, key) { return crypto.createHmac('sha256', key).update('adm.' + exp).digest('base64url'); }
function tokenOk(tok, key) {
  const [exp, sig] = String(tok || '').split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp, key));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function out(res, code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); }

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const keyB = process.env.ADM_KEY, fk = process.env.FIFTHNINE_KEY;
  if (!keyB) return out(res, 503, { erro: 'Falta ADM_KEY na Vercel.' });
  if (process.env.ADM_PASS) {
    const auth = String(req.headers.authorization || '').replace(/^Bearer /, '');
    if (!tokenOk(auth, Buffer.from(keyB, 'base64'))) return out(res, 401, { erro: 'Entre na Central com a senha primeiro.' });
  }
  if (!fk) return out(res, 503, { erro: 'Falta a chave da Fifth Nine (FIFTHNINE_KEY) na Vercel.', falta: 'chave' });
  const h = { Authorization: 'Bearer ' + fk.trim() };
  const id = req.query && req.query.id ? String(req.query.id).replace(/[^\w-]/g, '') : '';

  if (req.method === 'POST') {
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    b = b || {};
    const prompt = String(b.prompt || '').trim().slice(0, 2000);
    if (prompt.length < 8) return out(res, 400, { erro: 'Escreva uma descrição de pelo menos 8 letras.' });
    const size = SIZES.includes(b.size) ? b.size : '640x1152';
    let seconds = Math.round(Number(b.seconds) || 6);
    seconds = Math.max(4, Math.min(/^7|^1344|^1024/.test(size) ? 10 : 15, seconds));
    const body = { model: 'video', prompt, seconds, size, audio: b.audio === true };
    const r = await fetch(API, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    console.log(JSON.stringify({ evento: 'clipe_criado', status: r.status, seconds, size, id: j.id || null }));
    if (!r.ok) return out(res, r.status, { erro: (j.error && (j.error.message || j.error)) || ('A Fifth Nine respondeu ' + r.status) });
    return out(res, 200, { id: j.id, status: j.status, seconds, size, custo_usd: +(seconds * 0.04).toFixed(2) });
  }

  if (req.method === 'GET' && id) {
    if (req.query.mp4) {
      const r = await fetch(API + '/' + id + '/content', { headers: h });
      if (r.status === 409) return out(res, 409, { erro: 'Ainda está gerando.' });
      if (!r.ok) return out(res, r.status, { erro: 'Não deu para baixar (' + r.status + '). O vídeo expira 1 hora depois de pronto.' });
      res.statusCode = 200;
      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('Content-Disposition', 'inline; filename="tato-clipe-' + id.slice(-8) + '.mp4"');
      return Readable.fromWeb(r.body).pipe(res);
    }
    const r = await fetch(API + '/' + id, { headers: h });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return out(res, r.status, { erro: (j.error && (j.error.message || j.error)) || ('Erro ' + r.status) });
    return out(res, 200, { id, status: j.status, erro: j.error ? (j.error.message || String(j.error)) : null, expira: j.expires_at || null });
  }
  return out(res, 405, { erro: 'Método não aceito.' });
};
