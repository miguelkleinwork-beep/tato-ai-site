// Aviso de novo cadastro (Supabase Database Webhook -> esta função).
// Manda e-mail para o Miguel e o Rafael (via SMTP do Zoho) e uma mensagem no WhatsApp dele (CallMeBot).
//
// Variáveis de ambiente na Vercel:
//   WEBHOOK_SECRET      segredo enviado pelo Supabase no cabeçalho x-webhook-secret
//   ZOHO_SMTP_USER      conta que envia (ex.: miguel@tatodata.com)
//   ZOHO_SMTP_PASS      senha de app do Zoho (não a senha normal)
//   ZEPTO_TOKEN         chave de API do ZeptoMail (e-mails para cadastrados; se falhar, usa o SMTP)
//   NOTIFY_EMAIL        quem recebe o aviso (ex.: miguelkleinwork@gmail.com)
//   CALLMEBOT_PHONE     número do Miguel com DDI, ex.: +5521999999999
//   CALLMEBOT_APIKEY    chave recebida do CallMeBot
const nodemailer = require('nodemailer');
const { montar } = require('./_emails');

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Envia por ZeptoMail (API) se houver ZEPTO_TOKEN; se faltar ou falhar, cai no SMTP do Zoho.
async function enviar({ fromName, to, replyTo, subject, text, html }) {
  const user = process.env.ZOHO_SMTP_USER;
  const tok = process.env.ZEPTO_TOKEN;
  if (tok) {
    try {
      const auth = /^Zoho-enczapikey /.test(tok.trim()) ? tok.trim() : 'Zoho-enczapikey ' + tok.trim();
      const body = {
        from: { address: process.env.ZEPTO_FROM || user || 'miguel@tatodata.com', name: fromName },
        to: [{ email_address: { address: to } }],
        subject, textbody: text, htmlbody: html,
      };
      if (replyTo) body.reply_to = [{ address: replyTo }];
      const r = await fetch('https://api.zeptomail.com/v1.1/email', {
        method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body),
      });
      if (r.ok) return 'zepto';
      console.log(JSON.stringify({ evento: 'zepto_falhou', status: r.status, resp: (await r.text()).slice(0, 300) }));
    } catch (e) { console.log(JSON.stringify({ evento: 'zepto_erro', msg: e.message })); }
  }
  if (!user || !process.env.ZOHO_SMTP_PASS) throw new Error('sem credenciais');
  const t = nodemailer.createTransport({ host: 'smtp.zoho.com', port: 465, secure: true, auth: { user, pass: process.env.ZOHO_SMTP_PASS } });
  await t.sendMail({ from: `${fromName} <${user}>`, to, replyTo: replyTo || undefined, subject, text, html });
  return 'smtp';
}
const temEnvio = () => !!(process.env.ZEPTO_TOKEN || (process.env.ZOHO_SMTP_USER && process.env.ZOHO_SMTP_PASS));
// Aviso de novo cadastro: vai sempre para o Miguel (NOTIFY_EMAIL ou o Gmail dele) e para o Rafael.
const destinatariosAviso = () => [...new Set(
  [...(process.env.NOTIFY_EMAIL || '').split(','), 'miguelkleinwork@gmail.com', 'rafael@tatodata.com']
    .map(e => e.trim().toLowerCase()).filter(Boolean)
)];
const list = v => (Array.isArray(v) ? v.join(', ') : v || '—');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret || req.headers['x-webhook-secret'] !== secret) return res.status(401).json({ ok: false });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const r = body.record || body;
  const table = body.table || 'cadastros';

  // Mudança de etapa (webhook de UPDATE): manda o e-mail daquela etapa, uma vez, e não avisa o Miguel de novo
  if (body.type === 'UPDATE') {
    const MAP = { aprovado: 'aprovado', primeira_hora: 'primeira_hora', primeiro_pix: 'primeiro_pix', marco: 'dez_horas' };
    const antes = (body.old_record || {}).etapa, agora = r.etapa;
    const etapa = MAP[agora];
    if (!etapa || antes === agora) return res.status(200).json({ ok: true, etapa: 'sem mudança' });
    if (process.env.ONBOARDING_OFF === '1' || !temEnvio()) return res.status(200).json({ ok: true, etapa: 'desligado' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(r.email || ''))) return res.status(200).json({ ok: true, etapa: 'sem e-mail' });
    try {
      const m = montar(etapa, r);
      const via = await enviar({ fromName: 'TATO', to: r.email, replyTo: process.env.ZOHO_SMTP_USER, subject: m.assunto, text: m.texto, html: m.html });
      console.log(JSON.stringify({ evento: 'email_etapa', etapa: agora, id: r.id, via }));
      return res.status(200).json({ ok: true, etapa: agora, email: 'ok', via });
    } catch (e) { return res.status(200).json({ ok: false, etapa: agora, email: 'erro: ' + e.message }); }
  }
  if (body.type && body.type !== 'INSERT') return res.status(200).json({ ok: true, ignorado: body.type });

  const linhas = [
    ['Perfil', r.perfil === 'equipe' ? 'Negócio com até 20 pessoas' : (r.perfil === 'empresa' ? 'Empresa com mais de 20 pessoas' : (r.perfil === 'sozinho' ? 'Grava sozinho(a)' : r.perfil))],
    ['Negócio', r.negocio_nome ? `${r.negocio_nome}${r.equipe_tamanho ? ` · ${r.equipe_tamanho} pessoas` : ''}` : ''],
    ['Nome', r.nome],
    ['E-mail', r.email],
    ['WhatsApp', r.whatsapp],
    ['Cidade', [r.cidade, r.uf].filter(Boolean).join(' / ')],
    ['Áreas', list(r.areas)],
    ['Função', r.funcao],
    ['Onde grava', r.onde_grava],
    ['Horas por semana', r.horas_semana],
    ['Período', list(r.periodo)],
    ['Celular', [r.celular_sistema, r.celular_modelo].filter(Boolean).join(' · ')],
    ['Tem suporte', r.tem_suporte],
    ['Como conheceu', [r.como_conheceu, r.como_conheceu_detalhe].filter(Boolean).join(': ')],
    ['Campanha (utm)', [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(' / ')],
    ['Código de indicação', r.codigo_indicacao],
    ['Origem', r.origem],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');

  const assunto = `Novo cadastro na TATO: ${r.nome || 'sem nome'}${r.cidade ? ' (' + r.cidade + ')' : ''}`;
  const texto = linhas.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<p><b>${esc(assunto)}</b></p><table cellpadding="4">${linhas
    .map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`)
    .join('')}</table><p style="color:#888;font-size:12px">Tabela: ${esc(table)}</p>`;

  const out = { email: null, whatsapp: null, boas_vindas: null };

  try {
    if (process.env.ZOHO_SMTP_USER && process.env.ZOHO_SMTP_PASS) {
      const t = nodemailer.createTransport({
        host: 'smtp.zoho.com', port: 465, secure: true,
        auth: { user: process.env.ZOHO_SMTP_USER, pass: process.env.ZOHO_SMTP_PASS },
      });
      await t.sendMail({
        from: `TATO avisos <${process.env.ZOHO_SMTP_USER}>`,
        to: destinatariosAviso(),
        replyTo: r.email || undefined,
        subject: assunto, text: texto, html,
      });
      out.email = 'ok';
    } else out.email = 'sem credenciais';
  } catch (e) { out.email = 'erro: ' + e.message; }

  // E-mail de boas-vindas para quem se cadastrou (só no cadastro novo)
  try {
    const novo = !body.type || body.type === 'INSERT';
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(r.email || ''));
    if (novo && ok && temEnvio() && process.env.ONBOARDING_OFF !== '1') {
      const m = montar('boas_vindas', r);
      out.boas_vindas = 'ok via ' + await enviar({ fromName: 'TATO', to: r.email, replyTo: process.env.ZOHO_SMTP_USER, subject: m.assunto, text: m.texto, html: m.html });
    } else out.boas_vindas = novo ? (ok ? 'desligado' : 'sem e-mail') : 'não é cadastro novo';
  } catch (e) { out.boas_vindas = 'erro: ' + e.message; }

  try {
    if (process.env.CALLMEBOT_PHONE && process.env.CALLMEBOT_APIKEY) {
      const msg = `*${assunto}*\n${texto}`.slice(0, 1500);
      const u = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(process.env.CALLMEBOT_PHONE) +
        '&apikey=' + encodeURIComponent(process.env.CALLMEBOT_APIKEY) + '&text=' + encodeURIComponent(msg);
      const w = await fetch(u);
      out.whatsapp = w.ok ? 'ok' : 'http ' + w.status;
    } else out.whatsapp = 'sem credenciais';
  } catch (e) { out.whatsapp = 'erro: ' + e.message; }

  return res.status(200).json({ ok: true, ...out });
};
