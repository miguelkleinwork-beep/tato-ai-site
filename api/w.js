// Link de WhatsApp com código de origem: /w?b=CODIGO
// Leva para o WhatsApp da TATO com uma mensagem que já traz o código, para saber de onde a pessoa veio.
// Variável de ambiente na Vercel:
//   TATO_WHATSAPP   número do WhatsApp da TATO só com dígitos e DDI, ex.: 5521999999999
// Sem o número configurado, a pessoa vai para o cadastro com o código como utm_campaign.
module.exports = (req, res) => {
  const b = String((req.query && req.query.b) || 'SITE').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24) || 'SITE';
  const n = String(process.env.TATO_WHATSAPP || '').replace(/\D/g, '');
  console.log(JSON.stringify({ evento: 'whatsapp', codigo: b, origem: (req.headers.referer || '').slice(0, 200) }));
  res.setHeader('Cache-Control', 'no-store');
  if (n.length < 12) {
    res.statusCode = 302;
    res.setHeader('Location', `/cadastro?${b.includes('-EQ') ? 'perfil=equipe&' : (b.includes('CASA') ? 'perfil=sozinho&' : '')}utm_source=whatsapp&utm_campaign=${encodeURIComponent(b)}`);
    return res.end();
  }
  const txt = `Oi, TATO! Quero saber como gravar o trabalho e receber por hora aprovada. (código ${b})`;
  res.statusCode = 302;
  res.setHeader('Location', `https://wa.me/${n}?text=${encodeURIComponent(txt)}`);
  res.end();
};
