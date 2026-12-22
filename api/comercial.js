// App Comercial da TATO (/comercial): guarda o estado do app (leads, mensagens, visitas) no Supabase,
// para que todos que têm a senha da Central vejam os mesmos dados.
// Usa as mesmas variáveis da Central: ADM_PASS, ADM_KEY e SUPABASE_SECRET_KEY.
// Tabela: public.comercial_estado (id text pk, dados jsonb, atualizado timestamptz), com RLS ligado e sem políticas
// (só a chave secreta, no servidor, lê e grava).
const crypto = require('crypto');
const SB = 'https://yxkokflubesxvnyfnpwc.supabase.co';
const ID = 'principal';

function sign(exp, key) { return crypto.createHmac('sha256', key).update('adm.' + exp).digest('base64url'); }
function tokenOk(tok, key) {
  const [exp, sig] = String(tok || '').split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp, key));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function out(res, code, obj) { res.statusCode = code; res.end(JSON.stringify(obj)); }

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const keyB = process.env.ADM_KEY, sk = process.env.SUPABASE_SECRET_KEY;
  if (!process.env.ADM_PASS) return out(res, 403, { erro: 'Crie a senha da Central (ADM_PASS) na Vercel.' });
  if (!keyB) return out(res, 503, { erro: 'Falta ADM_KEY na Vercel.' });
  const auth = String(req.headers.authorization || '').replace(/^Bearer /, '');
  if (!tokenOk(auth, Buffer.from(keyB, 'base64'))) return out(res, 401, { erro: 'Entre com a senha.' });
  if (!sk) return out(res, 503, { erro: 'Falta SUPABASE_SECRET_KEY na Vercel.' });
  const h = { apikey: sk, Authorization: 'Bearer ' + sk, 'Content-Type': 'application/json' };

  if (req.method === 'GET') {
    const r = await fetch(SB + '/rest/v1/comercial_estado?id=eq.' + ID + '&select=dados,atualizado', { headers: h });
    if (!r.ok) return out(res, 502, { erro: 'O Supabase não respondeu (' + r.status + ').' });
    const j = await r.json();
    return out(res, 200, j.length ? { dados: j[0].dados, atualizado: j[0].atualizado } : { dados: null, atualizado: null });
  }
  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const dados = body && body.dados;
    if (!dados || !Array.isArray(dados.leads)) return out(res, 400, { erro: 'Dados inválidos.' });
    const atualizado = new Date().toISOString();
    const r = await fetch(SB + '/rest/v1/comercial_estado', {
      method: 'POST',
      headers: Object.assign({ Prefer: 'resolution=merge-duplicates,return=minimal' }, h),
      body: JSON.stringify({ id: ID, dados, atualizado })
    });
    if (!r.ok) return out(res, 502, { erro: 'Não consegui salvar (' + r.status + ').' });
    return out(res, 200, { ok: true, atualizado });
  }
  return out(res, 405, { erro: 'Método não aceito.' });
};
