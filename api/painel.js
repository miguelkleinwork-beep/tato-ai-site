// Painel da Central (/adm): números ao vivo para a visão estratégica.
// Junta o funil de locais (app Comercial, tabela comercial_estado) e o funil de pessoas (tabela cadastros).
// Só contagens: nenhum nome ou telefone sai daqui.
const crypto = require('crypto');
const SB = 'https://yxkokflubesxvnyfnpwc.supabase.co';

function sign(exp, key) { return crypto.createHmac('sha256', key).update('adm.' + exp).digest('base64url'); }
function tokenOk(tok, key) {
  const [exp, sig] = String(tok || '').split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp, key));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function out(res, code, obj) { res.statusCode = code; res.end(JSON.stringify(obj)); }
const isoDay = d => d.toISOString().slice(0, 10);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const keyB = process.env.ADM_KEY, sk = process.env.SUPABASE_SECRET_KEY;
  if (!keyB) return out(res, 503, { erro: 'Falta ADM_KEY na Vercel.' });
  const auth = String(req.headers.authorization || '').replace(/^Bearer /, '');
  if (!tokenOk(auth, Buffer.from(keyB, 'base64'))) return out(res, 401, { erro: 'Entre com a senha.' });
  if (!sk) return out(res, 503, { erro: 'Falta SUPABASE_SECRET_KEY na Vercel.' });
  const h = { apikey: sk, Authorization: 'Bearer ' + sk };

  const [rc, rk] = await Promise.all([
    fetch(SB + '/rest/v1/comercial_estado?id=eq.principal&select=dados,atualizado', { headers: h }),
    fetch(SB + '/rest/v1/cadastros?select=whatsapp,etapa,created_at&limit=2000', { headers: h })
  ]);
  const resp = { locais: null, pessoas: null };

  if (rc.ok) {
    const j = await rc.json();
    const leads = (j[0] && j[0].dados && j[0].dados.leads) || [];
    const por = {};
    const semana = isoDay(new Date(Date.now() - 7 * 864e5));
    let contatos7 = 0;
    for (const l of leads) {
      const s = l.stage || 'novo';
      por[s] = (por[s] || 0) + 1;
      if ((l.history || []).some(x => (x.d || '') >= semana && !/criad|adicionad/i.test(x.t || '') && /mensagem|etapa|feito|visit|liga|respond|enviad/i.test(x.t || ''))) contatos7++;
    }
    resp.locais = { total: leads.length, por, contatos7, atualizado: j[0] ? j[0].atualizado : null };
  }
  if (rk.ok) {
    const ls = await rk.json();
    const vistos = new Map();
    for (const c of ls) {
      const k = String(c.whatsapp || '').replace(/\D/g, '').slice(-11) || Math.random();
      if (!vistos.has(k)) vistos.set(k, c);
    }
    const por = {};
    const semana = new Date(Date.now() - 7 * 864e5).toISOString();
    let novos7 = 0;
    for (const c of vistos.values()) {
      const e = c.etapa || 'cadastrado';
      por[e] = (por[e] || 0) + 1;
      if ((c.created_at || '') >= semana) novos7++;
    }
    resp.pessoas = { total: vistos.size, por, novos7 };
  }
  return out(res, 200, resp);
};
