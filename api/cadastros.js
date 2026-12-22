// Central da TATO (/adm): lista os cadastros e muda a etapa de cada um.
// Mudar a etapa dispara o e-mail da etapa (webhook do Supabase -> /api/novo-cadastro).
// Variáveis na Vercel:
//   ADM_PASS             senha da Central (obrigatória aqui: a lista tem dados pessoais)
//   ADM_KEY              a mesma chave usada por /api/adm para assinar o acesso
//   SUPABASE_SECRET_KEY  chave secreta do Supabase (sb_secret_...), só no servidor
const crypto = require('crypto');
const SB = 'https://yxkokflubesxvnyfnpwc.supabase.co';
const ETAPAS = ['cadastrado', 'aprovado', 'primeira_hora', 'primeiro_pix', 'marco'];
const CAMPOS = 'id,created_at,nome,whatsapp,cidade,uf,perfil,negocio_nome,areas,funcao,onde_grava,celular_sistema,celular_modelo,etapa';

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
  if (!process.env.ADM_PASS) return out(res, 403, { erro: 'Para ver os cadastros, crie a senha da Central (ADM_PASS) na Vercel.', falta: 'senha' });
  if (!keyB) return out(res, 503, { erro: 'Falta ADM_KEY na Vercel.' });
  const auth = String(req.headers.authorization || '').replace(/^Bearer /, '');
  if (!tokenOk(auth, Buffer.from(keyB, 'base64'))) return out(res, 401, { erro: 'Entre com a senha.' });
  if (!sk) return out(res, 503, { erro: 'Falta a chave secreta do Supabase (SUPABASE_SECRET_KEY) na Vercel.', falta: 'chave' });
  const h = { apikey: sk, Authorization: 'Bearer ' + sk, 'Content-Type': 'application/json' };

  if (req.method === 'GET') {
    const r = await fetch(SB + '/rest/v1/cadastros?select=' + CAMPOS + '&order=created_at.desc&limit=500', { headers: h });
    if (!r.ok) return out(res, 502, { erro: 'O Supabase não respondeu (' + r.status + ').' });
    return out(res, 200, { cadastros: await r.json(), etapas: ETAPAS });
  }
  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const id = body && body.id, etapa = body && body.etapa;
    if (!id || !ETAPAS.includes(etapa)) return out(res, 400, { erro: 'Cadastro ou etapa inválidos.' });
    const r = await fetch(SB + '/rest/v1/cadastros?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH', headers: Object.assign({ Prefer: 'return=representation' }, h), body: JSON.stringify({ etapa })
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !Array.isArray(j) || !j.length) return out(res, 502, { erro: 'Não consegui salvar a etapa (' + r.status + ').' });
    console.log(JSON.stringify({ evento: 'adm_etapa', id, etapa }));
    return out(res, 200, { ok: true, cadastro: { id: j[0].id, etapa: j[0].etapa } });
  }
  return out(res, 405, { erro: 'Método não aceito.' });
};
