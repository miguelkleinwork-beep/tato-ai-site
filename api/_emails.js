// E-mails da jornada (onboarding) da TATO.
// Cada etapa tem um texto para quem grava sozinho ("pessoa") e outro para negócios ("negocio": equipe ou empresa).
// O e-mail 'boas_vindas' sai sozinho no cadastro. Os outros saem quando a etapa é marcada no cadastro (coluna etapa).
const SITE = 'https://www.tatodata.com';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';

const ETAPAS = {
  boas_vindas: {
    pessoa: r => ({
      assunto: 'Cadastro recebido. Bem-vindo(a) à TATO!',
      titulo: `Oi${r.nome ? ', ' + primeiro(r.nome) : ''}! Seu cadastro chegou.`,
      paragrafos: [
        'Que bom ter você com a gente. A TATO paga quem filma o próprio trabalho com o celular preso na cabeça. Esses vídeos ensinam robôs a fazer tarefas do dia a dia.',
        'Agora a gente confere o seu cadastro: sua área, o seu celular e os projetos abertos. Em até 2 dias úteis você recebe a resposta pelo WhatsApp.',
        'Enquanto isso, vale dar uma olhada em como gravar bem. Quem grava certo desde o começo tem mais horas aprovadas.',
      ],
      passos: ['Cadastro enviado', 'A gente avalia (até 2 dias úteis)', 'Você recebe as tarefas', 'Grava e recebe por hora aprovada'],
      atual: 1,
      botao: ['Ver como gravar bem', SITE + '/gravar'],
    }),
    negocio: r => ({
      assunto: `Cadastro recebido${r.negocio_nome ? ': ' + r.negocio_nome : ''}. Bem-vindos à TATO!`,
      titulo: `Oi${r.nome ? ', ' + primeiro(r.nome) : ''}! Recebemos o cadastro${r.negocio_nome ? ' da ' + r.negocio_nome : ''}.`,
      paragrafos: [
        'Obrigado pelo interesse. A TATO paga empresas para a equipe filmar o próprio serviço com o celular preso na cabeça. Esses vídeos ensinam robôs a trabalhar.',
        'Agora a gente confere quais atividades de vocês entram. Em até 2 dias úteis a gente chama no WhatsApp para combinar os próximos passos.',
        'Não tem investimento: o equipamento é nosso, e vocês decidem como dividir o valor com quem filma.',
      ],
      passos: ['Cadastro enviado', 'A gente valida as atividades', 'Contrato e equipamento', 'Equipe grava, empresa recebe'],
      atual: 1,
      botao: ['Falar no WhatsApp', SITE + '/w?b=EMAIL-BOASVINDAS'],
    }),
  },
  aprovado: {
    pessoa: r => ({
      assunto: 'Você foi aprovado(a) na TATO!',
      titulo: `Parabéns${r.nome ? ', ' + primeiro(r.nome) : ''}! Você está dentro.`,
      paragrafos: [
        'Seu cadastro foi aprovado. A partir de agora você pode gravar as tarefas da sua área e receber por cada hora aprovada.',
        'Pelo WhatsApp a gente manda as tarefas liberadas e o passo a passo para instalar o app de gravação.',
        'Dica de quem já grava: boa luz, celular firme na testa e as mãos sempre aparecendo.',
      ],
      passos: ['Cadastro enviado', 'Aprovado', 'Primeira hora aprovada', 'Primeiro Pix'],
      atual: 2,
      botao: ['Ver como gravar bem', SITE + '/gravar'],
    }),
    negocio: r => ({
      assunto: 'Tudo certo! Vocês agora são parceiros da TATO',
      titulo: `Bem-vindos${r.negocio_nome ? ', ' + r.negocio_nome : ''}!`,
      paragrafos: [
        'O contrato está assinado e a parceria começou. Obrigado pela confiança.',
        'Próximo passo: a gente leva o equipamento, mostra para a equipe como gravar e combina os horários. Leva cerca de 30 minutos.',
        'Cada pessoa que filma assina a própria autorização e pode parar quando quiser. Só aparecem as mãos e o serviço.',
      ],
      passos: ['Cadastro', 'Parceria assinada', 'Equipamento e treino', 'Primeiro pagamento'],
      atual: 2,
      botao: ['Combinar a entrega no WhatsApp', SITE + '/w?b=EMAIL-PARCERIA'],
    }),
  },
  primeira_hora: {
    pessoa: r => ({
      assunto: 'Sua primeira hora foi aprovada!',
      titulo: 'Primeira hora aprovada. Mandou bem!',
      paragrafos: [
        `${r.nome ? primeiro(r.nome) + ', sua' : 'Sua'} primeira gravação passou na revisão e já conta como hora aprovada.`,
        'O pagamento sai por Pix, no prazo que combinamos. Quanto mais você grava, mais fácil fica.',
      ],
      passos: ['Cadastro enviado', 'Aprovado', 'Primeira hora aprovada', 'Primeiro Pix'],
      atual: 3,
      botao: ['Ver tarefas e dicas', SITE + '/gravar'],
    }),
    negocio: r => ({
      assunto: 'As primeiras horas da sua equipe foram aprovadas',
      titulo: 'A equipe começou bem!',
      paragrafos: [
        `As primeiras gravações${r.negocio_nome ? ' da ' + r.negocio_nome : ''} passaram na revisão e já contam como horas aprovadas.`,
        'A gente manda o resumo de horas por pessoa no fim do mês, junto com o valor.',
      ],
      passos: ['Cadastro', 'Parceria assinada', 'Primeiras horas aprovadas', 'Primeiro pagamento'],
      atual: 3,
      botao: ['Falar com a TATO', SITE + '/w?b=EMAIL-1AHORA'],
    }),
  },
  primeiro_pix: {
    pessoa: r => ({
      assunto: 'Seu primeiro Pix da TATO saiu!',
      titulo: 'O primeiro pagamento caiu. Parabéns!',
      paragrafos: [
        `${r.nome ? primeiro(r.nome) + ', o' : 'O'} Pix das suas horas aprovadas foi enviado. Obrigado por fazer parte da TATO.`,
        'Conhece alguém que trabalha com as mãos e quer uma renda extra? Indique pelo seu código: quando a pessoa começar a gravar, você também ganha.',
      ],
      passos: ['Cadastro enviado', 'Aprovado', 'Primeira hora aprovada', 'Primeiro Pix'],
      atual: 4,
      botao: ['Indicar alguém', SITE + '/parceiros'],
    }),
    negocio: r => ({
      assunto: 'O primeiro pagamento da TATO foi feito',
      titulo: 'Primeiro pagamento feito!',
      paragrafos: [
        `O valor das horas aprovadas${r.negocio_nome ? ' da ' + r.negocio_nome : ''} foi pago. Obrigado pela parceria.`,
        'Conhece outro negócio que pode ganhar com o que a equipe já sabe fazer? Indique: a gente cuida do resto.',
      ],
      passos: ['Cadastro', 'Parceria assinada', 'Primeiras horas aprovadas', 'Primeiro pagamento'],
      atual: 4,
      botao: ['Indicar um negócio', SITE + '/parceiros'],
    }),
  },
  dez_horas: {
    pessoa: r => ({
      assunto: '10 horas aprovadas na TATO!',
      titulo: '10 horas aprovadas. Você já é das antigas!',
      paragrafos: [
        `${r.nome ? primeiro(r.nome) + ', você' : 'Você'} chegou a 10 horas aprovadas. Pouca gente chega tão rápido.`,
        'Seus vídeos estão ajudando a ensinar robôs a trabalhar de verdade. Obrigado!',
      ],
      passos: null,
      botao: ['Indicar alguém', SITE + '/parceiros'],
    }),
    negocio: r => ({
      assunto: 'Sua equipe passou de 100 horas aprovadas',
      titulo: '100 horas aprovadas!',
      paragrafos: [
        `A equipe${r.negocio_nome ? ' da ' + r.negocio_nome : ''} passou de 100 horas aprovadas. É uma marca e tanto.`,
        'Obrigado por fazer parte da TATO desde o começo.',
      ],
      passos: null,
      botao: ['Falar com a TATO', SITE + '/w?b=EMAIL-MARCO'],
    }),
  },
};

const LOGO = SITE + '/email/logo.png';
const FOTO = { boas_vindas: g => 'boasvindas-' + g, aprovado: g => 'aprovado-' + g, primeira_hora: () => 'primeirahora', primeiro_pix: () => 'pix', dez_horas: () => 'marco' };
const ALT = { boas_vindas: 'Mãos trabalhando com uma ferramenta', aprovado: 'Profissional trabalhando com as mãos', primeira_hora: 'Mãos separando peças', primeiro_pix: 'Mãos trabalhando numa cozinha', dez_horas: 'Mãos preparando café' };
const DESTAQUE = {
  primeira_hora: { pessoa: ['1 h', 'aprovada'], negocio: ['1ª', 'semana aprovada'] },
  primeiro_pix: { pessoa: ['Pix', 'enviado'], negocio: ['R$', 'pagamento feito'] },
  dez_horas: { pessoa: ['10 h', 'aprovadas'], negocio: ['100 h', 'aprovadas'] },
};
const GRAD = 'background:#b4bcff;background:linear-gradient(90deg,#a5e8ff,#b4bcff 55%,#dcc2ff)';

function trilha(passos, atual) {
  const w = Math.floor(100 / passos.length);
  const cel = passos.map((p, i) => {
    const feito = i < atual, agora = i === atual - 1;
    return `<td width="${w}%" valign="top" style="padding:0 3px">
<div style="height:8px;border-radius:4px;${feito ? GRAD : 'background:#e4e4df'}"></div>
<div style="font:${agora ? '700' : '400'} 12px/1.35 Arial,sans-serif;color:${feito ? '#0a0a0a' : '#9a9a94'};padding-top:8px">${feito ? '✓ ' : ''}${esc(p)}</div></td>`;
  }).join('');
  return `<tr><td style="padding:20px 37px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cel}</tr></table></td></tr>`;
}

function html(e) {
  const destaque = e.destaque ? `<tr><td style="padding:24px 40px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:14px;${GRAD}"><tr>
<td style="padding:22px 24px;font:700 52px/1 Arial,sans-serif;color:#0a0a0a;letter-spacing:-1px;white-space:nowrap" width="1">${esc(e.destaque[0])}</td>
<td style="padding:22px 24px 22px 0;font:600 18px/1.3 Arial,sans-serif;color:#0a0a0a">${esc(e.destaque[1])}</td></tr></table></td></tr>` : '';
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(e.assunto)}</title></head>
<body style="margin:0;background:#f1f1ee"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f1ee"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fbfbf9;border-radius:18px;overflow:hidden">
<tr><td style="padding:26px 40px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${LOGO}" width="96" height="26" alt="TATO" style="display:block"></td>
<td align="right" style="font:700 11px Arial,sans-serif;letter-spacing:2px;color:#4f58c9;text-transform:uppercase">${esc(e.selo || '')}</td></tr></table></td></tr>
<tr><td style="position:relative"><img src="${SITE}/email/${e.foto}.jpg" width="560" alt="${esc(e.alt)}" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="height:6px;line-height:6px;font-size:0;${GRAD}">&nbsp;</td></tr>
${destaque}
<tr><td style="padding:26px 40px 6px;font:700 27px/1.2 Arial,sans-serif;color:#0a0a0a;letter-spacing:-.3px">${esc(e.titulo)}</td></tr>
${e.paragrafos.map(p => `<tr><td style="padding:8px 40px;font:16px/1.55 Arial,sans-serif;color:#3a3a36">${esc(p)}</td></tr>`).join('')}
${e.passos ? trilha(e.passos, e.atual) : ''}
<tr><td style="padding:26px 40px 8px"><a href="${esc(e.botao[1])}" style="display:inline-block;background:#0a0a0a;color:#fbfbf9;text-decoration:none;font:700 16px Arial,sans-serif;padding:15px 26px;border-radius:999px">${esc(e.botao[0])} &rarr;</a></td></tr>
<tr><td style="padding:28px 40px 32px;font:13px/1.5 Arial,sans-serif;color:#8a8a84;border-top:1px solid #ececE8">Dúvidas? Responda este e-mail ou chame no WhatsApp <a href="${SITE}/w?b=EMAIL-RODAPE" style="color:#4f58c9">(21) 93618-7420</a>.<br>TATO · tatodata.com</td></tr>
</table></td></tr></table></body></html>`;
}

function texto(e) {
  return [e.titulo, '', ...e.paragrafos.flatMap(p => [p, '']), `${e.botao[0]}: ${e.botao[1]}`, '', 'Dúvidas? Responda este e-mail ou chame no WhatsApp (21) 93618-7420.', 'TATO · tatodata.com'].join('\n');
}

function montar(etapa, r) {
  const grupo = r.perfil === 'equipe' || r.perfil === 'empresa' ? 'negocio' : 'pessoa';
  const f = ETAPAS[etapa] && ETAPAS[etapa][grupo];
  if (!f) return null;
  const e = f(r);
  e.foto = FOTO[etapa](grupo); e.alt = ALT[etapa];
  e.destaque = DESTAQUE[etapa] && DESTAQUE[etapa][grupo];
  e.selo = { boas_vindas: 'Cadastro recebido', aprovado: grupo === 'pessoa' ? 'Aprovado' : 'Parceria', primeira_hora: 'Conquista', primeiro_pix: 'Conquista', dez_horas: 'Marco' }[etapa];
  return { assunto: e.assunto, html: html(e), texto: texto(e) };
}

module.exports = { ETAPAS, montar };
