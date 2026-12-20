// Central da TATO (/adm): entrega os dados só para quem tem a senha.
// Variáveis na Vercel:
//   ADM_PASS  senha de acesso (criada pelo Miguel no painel da Vercel)
//   ADM_KEY   chave que decifra api/_adm.enc (os dados ficam cifrados no repositório)
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const DAYS = 30;
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
function sign(exp, key) { return crypto.createHmac('sha256', key).update('adm.' + exp).digest('base64url'); }
function tokenOk(tok, key) {
  const [exp, sig] = String(tok || '').split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp, key));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function decrypt(key) {
  const raw = Buffer.from(fs.readFileSync(path.join(__dirname, '_adm.enc'), 'utf8'), 'base64');
  const iv = raw.subarray(0, 12), tag = raw.subarray(12, 28), ct = raw.subarray(28);
  const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]).toString('utf8');
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const pass = process.env.ADM_PASS, keyB = process.env.ADM_KEY;
  if (!keyB) { res.statusCode = 503; return res.end(JSON.stringify({ erro: 'Falta ADM_KEY na Vercel.' })); }
  const key = Buffer.from(keyB, 'base64');
  // Sem ADM_PASS, a Central fica aberta (escolha do Miguel até ele criar a senha).
  if (!pass) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const d = JSON.parse(decrypt(key));
    if (req.query && req.query.w) {   // resumo para o widget do iPhone
      const comigo = d.pend.filter(p => p.status !== 'Feito' && /Miguel/.test(p.quem || '')).map(p => ({ item: p.item, quando: p.quando || null, data: p.data || null }));
      const agenda = (d.agenda || []).map(([ini, fim, titulo]) => ({ ini, fim, titulo }));
      return res.end(JSON.stringify({ atualizado: d.atualizado, meta: d.meta, horas: d.horas || 0, prazos: d.prazos.map(([data, titulo]) => ({ data, titulo })), comigo, agenda }));
    }
    return res.end(JSON.stringify({ token: null, aberta: true, dados: d }));
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const auth = String(req.headers.authorization || '').replace(/^Bearer /, '');
  let token = null;
  if (auth && tokenOk(auth, key)) token = auth;
  else if (req.method === 'POST' && body.senha != null) {
    if (crypto.timingSafeEqual(sha(body.senha), sha(pass))) { const exp = String(Date.now() + DAYS * 864e5); token = exp + '.' + sign(exp, key); }
    else { await new Promise(r => setTimeout(r, 800)); console.log(JSON.stringify({ evento: 'adm_senha_errada' })); res.statusCode = 401; return res.end(JSON.stringify({ erro: 'Senha incorreta.' })); }
  }
  if (!token) { res.statusCode = 401; return res.end(JSON.stringify({ erro: 'Entre com a senha.' })); }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ token, dados: JSON.parse(decrypt(key)) }));
};
