// Mantém o projeto Supabase (plano grátis) ativo: uma leitura leve por dia, chamada pelo Vercel Cron.
// Não devolve nenhum dado do banco, só se a leitura funcionou.
const SB = 'https://yxkokflubesxvnyfnpwc.supabase.co';
module.exports = async (req, res) => {
  const key = process.env.SUPABASE_SECRET_KEY;
  let ok = false;
  try {
    const h = { apikey: key, Authorization: 'Bearer ' + key };
    const r = await fetch(SB + '/rest/v1/cadastros?select=id&limit=1', { headers: h });
    const r2 = await fetch(SB + '/rest/v1/comercial_estado?select=id&limit=1', { headers: h });
    ok = r.ok && r2.ok;
  } catch (e) {}
  res.statusCode = ok ? 200 : 502;
  res.end(JSON.stringify({ ok }));
};
