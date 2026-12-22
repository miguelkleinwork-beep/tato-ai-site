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
    fetch(SB + '/rest/v1/cadastros?select=whatsapp,etapa,created_at,como_conheceu,origem,codigo_indicacao,uf&limit=2000', { headers: h })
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
    // Marketing: de onde vêm, por semana, indicações e estados (só contagens)
    const canal = {}, conheceu = {}, uf = {}, semanas = {};
    let indicados = 0;
    const norm = o => {
      const t = String(o || '').toLowerCase();
      const m = t.match(/utm_source=([a-z0-9_-]+)/);
      if (m) return m[1];
      if (/indic|ref=|codigo/.test(t)) return 'indicação';
      if (!t) return 'direto';
      const old = /^https?:/.test(t);
      const h = old ? t.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '') : t.split(' > ')[0];
      if (old && /tatodata\.com/.test(h)) return (t.replace(/^https?:\/\/[^/]+/, '').split('?')[0]) || 'direto';
      if (/chatgpt|openai|perplexity|gemini\.google|copilot|claude\.ai|bing\.com\/chat/.test(h)) return 'IA (' + h.split('.')[0] + ')';
      if (/google\./.test(h)) return 'google';
      if (/instagram/.test(h)) return 'instagram';
      if (/facebook|fb\.com/.test(h)) return 'facebook';
      if (/whatsapp|wa\.me/.test(h)) return 'whatsapp';
      if (/youtube|youtu\.be/.test(h)) return 'youtube';
      if (/tiktok/.test(h)) return 'tiktok';
      if (/linkedin|lnkd/.test(h)) return 'linkedin';
      if (h === 'direto' || /tatodata\.com/.test(h)) return 'direto';
      if (h.includes('.')) return h;
      return t.split('?')[0] || 'direto';
    };
    const wk = iso => { const d = new Date(iso); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); };
    for (const c of vistos.values()) {
      const k1 = norm(c.origem); canal[k1] = (canal[k1] || 0) + 1;
      const k2 = String(c.como_conheceu || 'Não informado').trim() || 'Não informado'; conheceu[k2] = (conheceu[k2] || 0) + 1;
      const k3 = String(c.uf || '—').toUpperCase(); uf[k3] = (uf[k3] || 0) + 1;
      if (c.codigo_indicacao) indicados++;
      if (c.created_at) { const w = wk(c.created_at); semanas[w] = (semanas[w] || 0) + 1; }
    }
    resp.pessoas = { total: vistos.size, por, novos7, canal, conheceu, uf, semanas, indicados };
  }
  return out(res, 200, resp);
};
