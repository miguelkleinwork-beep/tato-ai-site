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
    const sk = process.env.SUPABASE_SECRET_KEY;
    const SB = 'https://yxkokflubesxvnyfnpwc.supabase.co/storage/v1';
    async function guardar(buf, nome, tipo) {   // bucket privado "clipes"; devolve link assinado de 6 h
      const sh = { apikey: sk, Authorization: 'Bearer ' + sk };
      await fetch(SB + '/bucket', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, sh), body: JSON.stringify({ id: 'clipes', name: 'clipes', public: false }) }).catch(() => {});
      const up = await fetch(SB + '/object/clipes/' + nome, { method: 'POST', headers: Object.assign({ 'Content-Type': tipo, 'x-upsert': 'true' }, sh), body: buf });
      if (!up.ok) throw new Error('O Supabase não guardou o arquivo (' + up.status + ').');
      const sg = await fetch(SB + '/object/sign/clipes/' + nome, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, sh), body: JSON.stringify({ expiresIn: 21600 }) });
      const sj = await sg.json().catch(() => ({}));
      if (!sg.ok || !sj.signedURL) throw new Error('Guardou, mas não gerou o link.');
      return SB + sj.signedURL;
    }
    if (b.guardar || b.tts || b.img) {
      if (!sk) return out(res, 503, { erro: 'Falta SUPABASE_SECRET_KEY na Vercel.' });
      try {
        if (b.guardar) {   // copia o MP4 pronto para o Storage
          const gid = String(b.guardar).replace(/[^\w-]/g, '');
          const v = await fetch(API + '/' + gid + '/content', { headers: h });
          if (!v.ok) return out(res, v.status, { erro: 'Não deu para pegar o vídeo (' + v.status + ').' });
          const buf = Buffer.from(await v.arrayBuffer());
          const nome = 'fifthnine/' + crypto.createHash('sha256').update(gid).digest('hex').slice(0, 16) + '.mp4';
          return out(res, 200, { url: await guardar(buf, nome, 'video/mp4'), bytes: buf.length });
        }
        if (b.img) {   // imagem (MiniMax H3 image), PNG
          const sizes = ['1024x1024', '1344x768', '768x1344', '1152x640', '640x1152', '864x864'];
          const size = sizes.includes(b.size) ? b.size : '768x1344';
          const g = await fetch('https://api.fifthnine.com/v1/images/generations', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify({ model: 'image', prompt: String(b.img).slice(0, 2000), size, response_format: 'b64_json' }) });
          const gj = await g.json().catch(() => ({}));
          if (!g.ok || !gj.data || !gj.data[0]) return out(res, g.status || 502, { erro: 'A Fifth Nine não gerou a imagem (' + g.status + ').' });
          const buf = Buffer.from(gj.data[0].b64_json, 'base64');
          const nome = 'img/' + crypto.createHash('sha256').update(size + b.img + Date.now()).digest('hex').slice(0, 16) + '.png';
          return out(res, 200, { url: await guardar(buf, nome, 'image/png'), size });
        }
        // narração (TTS da Fifth Nine)
        const input = String(b.tts).trim().slice(0, 4000);
        const voice = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'].includes(b.voice) ? b.voice : 'onyx';
        const speed = Math.max(0.5, Math.min(2, Number(b.speed) || 1.05));
        const t = await fetch('https://api.fifthnine.com/v1/audio/speech', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify({ model: 'tts', voice, input, response_format: 'mp3', speed }) });
        if (!t.ok) { const e = await t.text(); return out(res, t.status, { erro: 'A Fifth Nine não gerou a voz (' + t.status + '): ' + e.slice(0, 200) }); }
        const buf = Buffer.from(await t.arrayBuffer());
        const nome = 'voz/' + crypto.createHash('sha256').update(voice + speed + input).digest('hex').slice(0, 16) + '.mp3';
        return out(res, 200, { url: await guardar(buf, nome, 'audio/mpeg'), segundos: Number(t.headers.get('x-audio-duration-seconds')) || null, voice });
      } catch (e) { return out(res, 502, { erro: e.message }); }
    }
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
