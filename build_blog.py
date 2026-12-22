# Gera /gravar, /blog e os artigos do blog (estático). Rodar: python3 build_blog.py
import os, json, html, re

SITE = "https://www.tatodata.com"
WM = '<svg class="wm" viewBox="0 0 150 40" role="img" aria-label="TATO"><g fill="none" stroke="currentColor" stroke-width="4.6"><path d="M6 8h22M17 8v26"/><path d="M42 34l11-26 11 26"/><path d="M76 8h22M87 8v26"/><circle cx="125" cy="21" r="12.5"/></g></svg>'
MAIL = "mailto:contato@tatodata.com?subject=Quero%20participar%20do%20piloto&body=Nome%3A%0ACidade%3A%0AO%20que%20voc%C3%AA%20faz%20no%20dia%20a%20dia%20(cozinha%2C%20oficina%2C%20obra%2C%20estoque...)%3A%0ACelular%20(Android%20ou%20iPhone)%3A"

CSS = """
:root{--ink:#111;--mut:#5e5e58;--line:#e2e2de;--paper:#f5f5f3;--cash:#c5f53b;--rec:#ff3b30}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Barlow,system-ui,sans-serif;background:var(--paper);color:var(--ink);font-size:18px;line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:inherit}
.nav{position:sticky;top:0;z-index:9;display:flex;align-items:center;justify-content:space-between;height:64px;padding:0 22px;background:rgba(250,249,246,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.nav .wm{height:18px;width:auto;display:block}
.nav nav{display:flex;gap:22px;font-size:14.5px;font-weight:500}
.nav nav a{text-decoration:none;opacity:.8}.nav nav a:hover{opacity:1}
.btn{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 22px;border-radius:10px;background:var(--ink);color:#fff;text-decoration:none;font-weight:600;font-size:15px}
.btn.cash{background:var(--cash);color:var(--ink)}
.wrap{max-width:720px;margin:0 auto;padding:48px 22px 80px}
.kicker{font:500 13px 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
h1{font-family:'Barlow Condensed',Barlow,sans-serif;font-size:clamp(38px,7vw,56px);line-height:1;letter-spacing:-.005em;font-weight:700;margin:12px 0 18px}
h2{font-family:'Barlow Condensed',Barlow,sans-serif;font-size:30px;line-height:1.05;letter-spacing:0;font-weight:700;margin:40px 0 12px}
h3{font-size:20px;font-weight:600;margin:28px 0 8px}
p,ul,ol{margin:0 0 16px}ul,ol{padding-left:22px}li{margin-bottom:6px}
.lead{font-size:20px;color:#333}
.meta{font-size:14px;color:var(--mut);margin-bottom:28px}
.cover{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin:8px 0 28px;background:#ddd}
.box{background:#fff;border:1px solid var(--line);border-radius:12px;padding:20px 22px;margin:24px 0}
.cta{background:var(--ink);color:#fff;border-radius:16px;padding:28px;margin:40px 0 0;display:grid;gap:14px}
.cta h3{margin:0;font-size:24px}.cta p{margin:0;color:#cfcfcf}
.tldr{border-left:4px solid var(--cash)}.tldr p{margin:6px 0 0}
.aud{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}.aud a{border:1px solid var(--line);background:#fff;border-radius:8px;padding:8px 16px;font-size:15px;text-decoration:none;font-weight:500}
.src{font-size:14px;color:var(--mut);border-top:1px solid var(--line);margin-top:40px;padding-top:16px}
.src a{word-break:break-word}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px;margin-top:28px}
.card{display:block;text-decoration:none;background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.card img{width:100%;aspect-ratio:16/10;object-fit:cover;display:block}
.card div{padding:16px 18px 20px}.card h3{margin:6px 0 6px;font-size:19px;line-height:1.25}.card p{font-size:15px;color:var(--mut);margin:0}
footer{border-top:1px solid var(--line);padding:30px 22px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:14px;font-size:14px;color:var(--mut)}
footer a{text-decoration:none}
.hero{position:relative;min-height:78vh;display:grid;align-items:end;color:#fff;overflow:hidden}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.1),rgba(0,0,0,.8))}
.hero .in{position:relative;z-index:2;max-width:1000px;margin:0 auto;width:100%;padding:40px 22px 56px}
.hero h1{color:#fff;font-size:clamp(38px,7vw,68px)}
.hero p{font-size:20px;color:#e6e6e6;max-width:620px}
.steps3{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:24px 0}
.steps3 .box{margin:0}.steps3 b{display:block;font-size:30px;line-height:1;margin-bottom:8px}
.grid-img{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:20px 0}
.grid-img figure{margin:0}.grid-img img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;display:block}.grid-img figcaption{font-size:14px;font-weight:600;margin-top:6px}
@media(max-width:640px){.nav nav a.hide-m{display:none}body{font-size:17px}}
"""

NAV_PT='<a href="/gravar">Ganhe gravando</a><a href="/blog">Blog</a><a href="/" class="hide-m">Para empresas</a>'
NAV_EN='<a href="/labs">For AI labs</a><a href="/blog#labs">Insights</a><a href="mailto:miguel@tatodata.com" class="hide-m">Contact</a>'

def page(title, desc, path, body, ld=None, img="/blog/img/capa.jpg", lang="pt-BR"):
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in (ld or []))
    return f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{SITE}{path}"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="{SITE}{img}"><meta property="og:type" content="article">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%277%27 fill=%27%230a0a0a%27/%3E%3Cpath d=%27M8 25l8-18 8 18%27 fill=%27none%27 stroke=%27white%27 stroke-width=%273.4%27/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
{lds}<style>{CSS}</style><script src="/t.js"></script></head><body>
<header class="nav"><a href="/" aria-label="TATO">{WM}</a><nav>{NAV_EN if lang=="en" else NAV_PT}</nav></header>
{body}
<footer><span>© 2026 TATO · tatodata.com</span><span><a href="/gravar">Ganhe gravando</a> · <a href="/parceiros">Parceiros</a> · <a href="/blog">Blog</a> · <a href="mailto:contato@tatodata.com">contato@tatodata.com</a></span></footer>
</body></html>"""

CTA = f"""<div class="cta"><h3>Quer gravar e receber?</h3><p>Estamos abrindo vagas para o piloto da TATO. Você escolhe uma tarefa, grava cerca de 1 minuto com o celular na testa e recebe por minuto aprovado.</p><div><a class="btn cash" href="/gravar">Quero participar</a></div></div>"""

POSTS = [
 dict(slug="ganhar-dinheiro-gravando-tarefas", img="/blog/img/cozinha.jpg",
  title="Como ganhar dinheiro gravando tarefas do dia a dia",
  desc="Empresas de IA e robótica estão pagando por vídeos curtos de tarefas reais. Veja como funciona, quem pode participar e como começar.",
  kicker="Guia", date="2026-12-05",
  body="""
<p class="lead">Cozinhar, organizar um estoque, trocar o óleo de um carro: tarefas que você faz todo dia viraram matéria-prima para uma nova área da inteligência artificial. E tem empresa pagando por elas.</p>
<h2>Por que alguém pagaria por um vídeo de você cozinhando?</h2>
<p>Robôs e sistemas de IA que trabalham no mundo físico precisam ver como pessoas reais usam as mãos. Texto e foto da internet não bastam: o que falta são vídeos gravados do ponto de vista de quem faz a tarefa, com as mãos aparecendo, no ritmo normal do dia a dia.</p>
<p>Esse tipo de vídeo é difícil de conseguir em escala. Por isso, plataformas começaram a pagar pessoas comuns para gravar. No Brasil, o assunto já chegou à TV: o Jornal da Band mostrou brasileiros ganhando dinheiro gravando tarefas domésticas, e o mercado já se expande para comércio, serviços e agricultura.</p>
<h2>Como funciona, na prática</h2>
<ol>
<li><b>Escolha uma tarefa.</b> Cada tarefa tem um exemplo em vídeo e o valor pago aparece antes de você gravar.</li>
<li><b>Prenda o celular na testa.</b> Uma faixa de cabeça simples resolve. A câmera de trás fica virada para as suas mãos.</li>
<li><b>Grave cerca de 1 minuto.</b> No seu ritmo, sem encenar.</li>
<li><b>Envie pelo app.</b> A equipe revisa e, aprovado, o valor entra no seu saldo.</li>
</ol>
<h2>Quem pode participar</h2>
<p>Qualquer pessoa maior de 18 anos que faça tarefas com as mãos: em casa, na cozinha de um restaurante, numa oficina, numa obra, num estoque. Quem trabalha com as mãos tem vantagem, porque as tarefas de trabalho são mais raras e mais procuradas.</p>
<div class="box"><b>O que costuma ser recusado</b><ul style="margin:8px 0 0"><li>Mãos fora do quadro na maior parte do vídeo.</li><li>Rosto de outras pessoas, crianças ou documentos à vista.</li><li>Imagem tremida, escura ou com a câmera longe demais.</li></ul></div>
<h2>Cuidados antes de se cadastrar em qualquer plataforma</h2>
<ul>
<li>Leia o termo de uso: ele deve dizer para que os vídeos serão usados.</li>
<li>Confira se a plataforma borra rostos de terceiros e segue a LGPD.</li>
<li>Desconfie de ganhos mensais muito altos. Reportagens mostram que o valor real depende de horas de vídeo aprovadas, e que repetir a mesma tarefa em casa tem limite.</li>
<li>Você não deveria precisar pagar nada para começar.</li>
</ul>
""" + CTA,
  sources=[("Jornal da Band: brasileiros ganham dinheiro gravando tarefas domésticas para treinar robôs","https://www.band.com.br/ciencia-e-tecnologia/brasileiros-ganham-dinheiro-gravando-tarefas-domesticas-para-treinar-robos"),
           ("TNH1: brasileiros ganham para gravar tarefas domésticas usadas no treino de robôs","https://www.tnh1.com.br/tnh1-variedades/?p=37409")]),
 dict(slug="quanto-paga-gravar-videos-para-ia", img="/blog/img/cafe.jpg",
  title="Quanto paga gravar vídeos para treinar IA no Brasil?",
  desc="Valores que as plataformas divulgam, o que realmente conta para o pagamento e como calcular quanto você pode ganhar gravando tarefas.",
  kicker="Dinheiro", date="2026-12-05",
  body="""
<p class="lead">A pergunta que todo mundo faz antes de começar. A resposta curta: depende de quantos minutos de vídeo forem aprovados, não de quanto tempo você passou gravando.</p>
<h2>A unidade é o tempo aprovado</h2>
<p>As plataformas pagam pelo tempo de vídeo que passa na revisão. Se você gravar 10 minutos e 7 forem aprovados, recebe por 7. Por isso, gravar certo da primeira vez vale mais do que gravar muito.</p>
<h2>O que o mercado mostra hoje</h2>
<ul>
<li>Uma referência pública da Hub, uma das plataformas do setor, indicava US$ 3,00 por hora de gravação aprovada em tarefas residenciais, em novembro de 2026.</li>
<li>Uma reportagem do TNH1 apurou que o pagamento real costuma ficar entre R$ 20 e R$ 25 por hora de vídeo validada, bem abaixo da renda média de R$ 4.500 por mês anunciada por uma empresa.</li>
</ul>
<h2>Como funciona na TATO</h2>
<p>Na TATO, o valor por minuto aprovado aparece em cada tarefa <b>antes</b> de você gravar. Tarefas de trabalho (oficina, obra, cozinha profissional, estoque) tendem a valer mais, porque são mais difíceis de encontrar.</p>
<div class="box"><b>Como calcular</b><p style="margin:8px 0 0">Minutos aprovados × valor por minuto da tarefa = quanto você recebe. Exemplo: 20 vídeos de 1 minuto aprovados numa tarefa de R$ X por minuto rendem 20 × X.</p></div>
<h2>Como aumentar a aprovação</h2>
<ul><li>Mãos sempre visíveis e perto da câmera.</li><li>Boa luz e celular firme na testa.</li><li>Uma tarefa por vídeo, do começo ao fim.</li><li>Variar o lugar e os objetos: vídeos repetidos valem menos.</li></ul>
""" + CTA,
  sources=[("Skdesu: Hub Data, como ganhar dinheiro gravando tarefas","https://skdesu.com/hub-data-ganhar-dinheiro-gravando-tarefas/"),
           ("TNH1: brasileiros ganham para gravar tarefas domésticas","https://www.tnh1.com.br/tnh1-variedades/?p=37409")]),
 dict(slug="como-gravar-video-celular-na-testa", img="/blog/img/parafusos.jpg",
  title="Como gravar com o celular na testa e ter o vídeo aprovado",
  desc="Guia prático: faixa de cabeça, enquadramento, luz e os erros que fazem um vídeo ser recusado.",
  kicker="Como gravar", date="2026-12-05",
  body="""
<p class="lead">O segredo de um vídeo aprovado é simples: a câmera precisa ver o que os seus olhos veem enquanto as suas mãos trabalham.</p>
<h2>1. O equipamento</h2>
<p>Você só precisa do celular e de uma faixa de cabeça para celular, dessas vendidas para gravar vídeos em primeira pessoa. Pesquisadores já mostraram que um celular comum preso na cabeça grava vídeo bom o suficiente para treinar robôs.</p>
<h2>2. O enquadramento</h2>
<ul><li>Câmera de trás, celular na horizontal ou como a tarefa pedir.</li><li>Incline levemente para baixo: suas mãos devem ficar no centro da imagem.</li><li>Distância de braço: nem colado no objeto, nem longe demais.</li></ul>
<h2>3. Luz e estabilidade</h2>
<ul><li>Prefira luz natural ou o ambiente bem iluminado.</li><li>Movimente a cabeça com calma. Gire o corpo em vez de virar a cabeça rápido.</li></ul>
<h2>4. Privacidade</h2>
<ul><li>Não grave o rosto de outras pessoas nem crianças.</li><li>Evite telas, documentos e etiquetas com nomes.</li><li>Grave só onde você tem permissão.</li></ul>
<h2>5. Os erros mais comuns</h2>
<ol><li>Mãos saindo do quadro.</li><li>Câmera apontada para o horizonte em vez das mãos.</li><li>Vídeo curto demais ou com a tarefa pela metade.</li><li>Encenar: faça no ritmo normal.</li></ol>
""" + CTA,
  sources=[("EgoKit (2026): gravação egocêntrica com celular e headsets","https://arxiv.org/abs/2605.16797")]),
 dict(slug="por-que-empresas-de-ia-pagam-por-videos", img="/blog/img/obra.jpg",
  title="Por que empresas de IA pagam por vídeos em primeira pessoa",
  desc="O que é IA física, por que robôs aprendem com vídeos de mãos humanas e o papel do Brasil nesse mercado.",
  kicker="Entenda", date="2026-12-05",
  body="""
<p class="lead">Os modelos de linguagem aprenderam lendo a internet. Os robôs precisam aprender vendo gente trabalhar, e esse tipo de vídeo quase não existe.</p>
<h2>O que é "IA física"</h2>
<p>É a inteligência artificial que age no mundo real: braços robóticos em fábricas, robôs em armazéns e, cada vez mais, humanoides pensados para casas e serviços. Para aprender a pegar, cortar, apertar ou dobrar, esses sistemas estudam demonstrações humanas.</p>
<h2>Por que primeira pessoa</h2>
<p>Gravado da cabeça de quem faz, o vídeo mostra exatamente o que importa: onde estão as mãos, o que elas seguram e em que ordem a tarefa acontece. Grandes bases de pesquisa, como Ego4D, EPIC-KITCHENS e EgoDex, da Apple, foram construídas assim.</p>
<h2>O papel do Brasil</h2>
<p>Diversidade conta. Cozinhas, oficinas, obras e comércios brasileiros têm ferramentas, objetos e jeitos de trabalhar diferentes dos que aparecem nas bases americanas e europeias. É isso que a TATO organiza: vídeo do mundo real, do Brasil, com consentimento e privacidade.</p>
<h2>E a privacidade?</h2>
<p>Na TATO, quem grava assina um termo que explica o uso. Rostos de terceiros, placas, telas e documentos são borrados antes de qualquer entrega, seguindo a LGPD.</p>
<p>Tem uma empresa com câmeras de frota, segurança ou operação? <a href="/">Veja como a TATO trabalha com empresas</a>.</p>
""" + CTA,
  sources=[("Ego4D","https://ego4d-data.org/"),("EPIC-KITCHENS (arXiv)","https://arxiv.org/abs/2005.00343"),("EgoDex, Apple (arXiv)","https://arxiv.org/abs/2505.11709")]),
]


POSTS += [
 dict(slug="renda-extra-trabalhando-com-as-maos", img="/blog/img/oleo.jpg",
  title="Renda extra para quem trabalha com as mãos: mecânicos, cozinheiros e pedreiros",
  desc="Quem trabalha em oficina, cozinha ou obra tem as tarefas mais procuradas para treinar robôs. Veja como transformar sua rotina em renda extra.",
  kicker="Renda extra", date="2026-12-05",
  body="""
<p class="lead">Se você passa o dia com uma ferramenta na mão, sua rotina vale mais do que parece. As tarefas de trabalho são justamente as mais difíceis de encontrar em vídeo.</p>
<h2>Por que tarefas de trabalho valem mais</h2>
<p>Vídeos de alguém lavando louça em casa são relativamente fáceis de conseguir. Já um mecânico trocando óleo, um confeiteiro modelando massa ou um eletricista passando fio são raros. É esse tipo de demonstração que sistemas de IA física mais precisam para aprender tarefas de verdade.</p>
<h2>Profissões que se encaixam</h2>
<ul><li><b>Oficina:</b> mecânico, eletricista automotivo, borracheiro, marceneiro, técnico de eletrônica.</li><li><b>Cozinha:</b> cozinheiro, confeiteiro, padeiro, barista, ajudante de cozinha.</li><li><b>Obra:</b> pedreiro, pintor, azulejista, montador de móveis.</li><li><b>Estoque e comércio:</b> estoquista, separador, repositor, conferente.</li></ul>
<h2>Posso gravar no meu trabalho?</h2>
<p>Só com permissão de quem é responsável pelo lugar. E sem filmar colegas, clientes, telas ou documentos. Se você for autônomo, a decisão é sua. Se for funcionário, converse com o seu chefe antes: muitas empresas topam, e algumas até se tornam parceiras.</p>
<div class="box"><b>Dica</b><p style="margin:8px 0 0">Grave tarefas curtas e completas: começar, fazer e terminar em cerca de 1 minuto. Vídeos variados (lugares, peças, ferramentas diferentes) costumam valer mais do que repetir a mesma coisa.</p></div>
<p>Dono de empresa? A TATO também trabalha com empresas que querem transformar vídeo da operação em receita. <a href="/">Saiba mais</a>.</p>
""" + CTA,
  sources=[("Jornal da Band: brasileiros ganham dinheiro gravando tarefas para treinar robôs","https://www.band.com.br/ciencia-e-tecnologia/brasileiros-ganham-dinheiro-gravando-tarefas-domesticas-para-treinar-robos")]),
 dict(slug="privacidade-lgpd-gravar-videos-ia", img="/blog/img/estoque.jpg",
  title="Gravar vídeos para IA é seguro? Privacidade, LGPD e o que conferir",
  desc="O que acontece com o seu vídeo, o que deve ser borrado e quais cuidados tomar antes de gravar tarefas para plataformas de IA.",
  kicker="Privacidade", date="2026-12-05",
  body="""
<p class="lead">Antes de mandar qualquer vídeo, vale entender para onde ele vai e o que a plataforma faz com ele.</p>
<h2>O que a plataforma deve deixar claro</h2>
<ul><li>Para que o vídeo será usado (treinar sistemas de IA e robótica, por exemplo).</li><li>Se o vídeo pode ser licenciado para outras empresas.</li><li>Como pedir a exclusão dos seus vídeos.</li><li>Como e quando você recebe.</li></ul>
<h2>O que deve ser removido ou borrado</h2>
<p>Rostos de outras pessoas, crianças, placas de carro, telas, documentos e qualquer texto pessoal. Em vídeo de primeira pessoa, o seu rosto quase nunca aparece, o que já ajuda.</p>
<h2>O que você pode fazer</h2>
<ul><li>Grave em um canto organizado, sem fotos de família ou correspondência à vista.</li><li>Desligue a TV ou o computador ao fundo.</li><li>Não grave no trabalho sem permissão.</li><li>Leia o termo antes de aceitar.</li></ul>
<h2>Como a TATO faz</h2>
<p>Quem participa aceita um termo que explica o uso dos vídeos. Antes de qualquer entrega, rostos de terceiros, placas, telas e documentos são borrados, e os dados seguem a LGPD. Dá para pedir a exclusão de vídeos ainda não entregues pelo contato@tatodata.com.</p>
""" + CTA,
  sources=[("LGPD (Lei 13.709/2018)","https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm")]),
 dict(slug="app-que-paga-para-gravar-videos", img="/blog/img/t-massa.jpg",
  title="App que paga para gravar vídeos: como funciona e como escolher",
  desc="Existem apps que pagam para você gravar tarefas do dia a dia. Veja como eles funcionam, o que conferir antes de começar e como receber mais.",
  kicker="Guia", date="2026-12-05",
  body="""
<p class="lead">Você grava uma tarefa que já sabe fazer, o vídeo é revisado e, se for aprovado, você recebe. É esse o modelo dos apps que pagam para gravar vídeos.</p>
<h2>Como esses apps funcionam</h2>
<ol><li><b>Você escolhe uma tarefa</b>: cortar, lavar, montar, organizar, consertar.</li><li><b>Grava em primeira pessoa</b>, com o celular preso na testa, mostrando as mãos.</li><li><b>Envia pelo app</b> e o vídeo passa por revisão.</li><li><b>Recebe pelo tempo aprovado</b>, não pelo tempo que passou gravando.</li></ol>
<h2>O que conferir antes de começar</h2>
<ul><li><b>Valor visível antes de gravar.</b> Você deve saber quanto a tarefa paga por minuto ou por hora aprovada.</li><li><b>Como e quando você recebe.</b> Pix, transferência ou outra forma, e em quanto tempo.</li><li><b>Critérios de aprovação claros.</b> Exemplos do que é aceito e do que é recusado.</li><li><b>Termo de uso dos vídeos.</b> Para que eles serão usados e como pedir exclusão.</li><li><b>Contato de verdade.</b> Um e-mail ou canal para tirar dúvidas.</li></ul>
<h2>Como receber mais</h2>
<ul><li>Siga o vídeo de exemplo de cada tarefa.</li><li>Prefira tarefas de trabalho, que costumam pagar mais.</li><li>Grave em lugares e com objetos diferentes: variedade vale mais do que repetição.</li></ul>
<h2>Na TATO</h2>
<p>Cada tarefa no app tem um vídeo de exemplo e o valor por minuto aprovado. Você escolhe, grava cerca de 1 minuto e envia. Veja também <a href="/blog/como-gravar-video-celular-na-testa">como ter o vídeo aprovado</a> e <a href="/blog/quanto-paga-gravar-videos-para-ia">quanto paga</a>.</p>
""" + CTA,
  sources=[("Jornal da Band: brasileiros ganham dinheiro gravando tarefas para treinar robôs","https://www.band.com.br/ciencia-e-tecnologia/brasileiros-ganham-dinheiro-gravando-tarefas-domesticas-para-treinar-robos")]),
 dict(slug="trabalho-em-casa-pelo-celular", img="/blog/img/t-cafe.jpg",
  title="Trabalho em casa pelo celular: gravar tarefas é uma opção?",
  desc="Gravar tarefas do dia a dia virou uma forma de renda extra pelo celular. Veja quem pode fazer, quanto tempo leva e como encaixar na rotina.",
  kicker="Renda extra", date="2026-12-05",
  body="""
<p class="lead">Fazer café, organizar a despensa, separar parafusos. Tarefas que você já faz podem virar renda extra quando gravadas do jeito certo.</p>
<h2>Quem pode fazer</h2>
<ul><li>Maiores de 18 anos com celular com câmera.</li><li>Quem tem uma rotina com as mãos: casa, cozinha, oficina, obra, comércio.</li><li>Não precisa de experiência com vídeo nem de equipamento caro.</li></ul>
<h2>Quanto tempo leva</h2>
<p>Cada vídeo tem cerca de 1 minuto. Somando preparar o lugar, gravar e enviar, dá para fazer algumas tarefas em uma pausa do dia. O ideal é gravar enquanto você já faria aquilo de qualquer jeito.</p>
<h2>Como encaixar na rotina</h2>
<ul><li><b>Manhã:</b> café, louça, arrumar a cozinha.</li><li><b>No trabalho, com permissão:</b> tarefas de oficina, estoque ou cozinha.</li><li><b>Fim de semana:</b> pequenos consertos, organização, montagem.</li></ul>
<div class="box"><b>Expectativa certa</b><p style="margin:8px 0 0">É renda extra, não salário. Quanto você recebe depende dos minutos aprovados e das tarefas disponíveis no momento.</p></div>
""" + CTA,
  sources=[("TNH1: brasileiros ganham para gravar tarefas domésticas","https://www.tnh1.com.br/tnh1-variedades/?p=37409")]),
 dict(slug="hub-capture-e-outros-apps-de-gravar-tarefas", img="/blog/img/t-oleo.jpg",
  title="Hub Capture e outros apps de gravar tarefas: o que comparar",
  desc="Apps como o Hub Capture pagam para gravar tarefas. Veja o que comparar entre eles: valor, aprovação, forma de pagamento e privacidade.",
  kicker="Compare", date="2026-12-05",
  body="""
<p class="lead">Com a procura por vídeos em primeira pessoa para treinar sistemas de IA, surgiram vários apps que pagam para gravar tarefas. Eles funcionam de forma parecida, mas os detalhes mudam bastante.</p>
<h2>O modelo em comum</h2>
<p>O Hub Capture, app da Hub, é um dos mais conhecidos: as descrições nas lojas falam em gravar atividades e receber depois que as contribuições são aprovadas. A maioria dos apps do setor segue essa lógica de tarefa, gravação, revisão e pagamento.</p>
<h2>O que comparar</h2>
<ul><li><b>Valor e moeda.</b> Alguns pagam em dólar, outros em reais. Veja quanto sobra depois da conversão e das taxas de saque.</li><li><b>Tempo aprovado x tempo gasto.</b> Preparar, gravar e enviar leva mais tempo do que o vídeo que é aprovado.</li><li><b>Tarefas disponíveis.</b> Tarefas que combinam com a sua rotina rendem mais.</li><li><b>Clareza na recusa.</b> Saber por que um vídeo foi recusado ajuda a acertar no próximo.</li><li><b>Privacidade.</b> Leia o termo e veja se a plataforma borra rostos de terceiros, telas e documentos.</li></ul>
<h2>Onde a TATO é diferente</h2>
<ul><li>Pagamento em reais, com o valor por minuto aprovado visível em cada tarefa.</li><li>Vídeo de exemplo em todas as tarefas.</li><li>Foco em tarefas de trabalho brasileiras: cozinha, oficina, obra e estoque.</li></ul>
""" + CTA,
  sources=[("Skdesu: Hub Data, como ganhar dinheiro gravando tarefas","https://skdesu.com/hub-data-ganhar-dinheiro-gravando-tarefas/")]),
]

os.makedirs("blog/img", exist_ok=True)
exec(open("blog_extra.py").read())
for p in POSTS:
    en = p.get("lang")=="en"
    p.setdefault("tldr", TLDR.get(p["slug"],""))
    p.setdefault("faq", FAQS.get(p["slug"],[]))
    srcs = '<div class="src"><b>'+("Sources" if en else "Fontes")+'</b><ul>' + "".join(f'<li><a href="{u}" rel="nofollow noopener" target="_blank">{html.escape(t)}</a></li>' for t,u in p["sources"]) + '</ul></div>'
    tl = f'<div class="box tldr"><b>{"In short" if en else "Resumo"}</b><p>{p["tldr"]}</p></div>' if p["tldr"] else ""
    fq = (f'<h2>{"FAQ" if en else "Perguntas frequentes"}</h2>' + "".join(f'<h3>{q}</h3><p>{a}</p>' for q,a in p["faq"])) if p["faq"] else ""
    by = "TATO team · December 5, 2026" if en else "Equipe TATO · 5 de dezembro de 2026"
    body = f'<main class="wrap"><article><div class="kicker">{p["kicker"]}</div><h1>{p["title"]}</h1><div class="meta">{by}</div><img class="cover" src="{p["img"]}" alt="">{tl}{p["body"]}{fq}{srcs}</article></main>'
    ld = [{"@context":"https://schema.org","@type":"Article","headline":p["title"],"description":p["desc"],"inLanguage":"en" if en else "pt-BR","datePublished":p["date"],"dateModified":"2026-12-05","author":{"@type":"Organization","name":"TATO","url":SITE},"publisher":ORG,"image":SITE+p["img"],"mainEntityOfPage":SITE+"/blog/"+p["slug"]}]
    if p["faq"]: ld.append({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub("<[^>]+>","",a)}} for q,a in p["faq"]]})
    open(f'blog/{p["slug"]}.html','w').write(page(p["title"]+" · TATO", p["desc"], "/blog/"+p["slug"], body, ld, p["img"], "en" if en else "pt-BR"))

def mk(ps): return "".join(f'<a class="card" href="/blog/{p["slug"]}"><img src="{p["img"]}" alt="" loading="lazy"><div><span class="kicker">{p["kicker"]}</span><h3>{p["title"]}</h3><p>{p["desc"]}</p></div></a>' for p in ps)
B2C=[p for p in POSTS if p.get("aud","b2c")=="b2c"]; EMP=[p for p in POSTS if p.get("aud")=="empresas"]; LAB=[p for p in POSTS if p.get("aud")=="labs"]
cards = mk(B2C)
idx = f'''<main class="wrap" style="max-width:1080px"><div class="kicker">Blog</div><h1>Vídeo do mundo real para IA</h1><p class="lead">Guias para quem quer ganhar gravando, para empresas com câmeras na operação e, em inglês, para laboratórios de IA e robótica.</p>
<div class="aud"><a href="#quem-grava">Quem grava</a><a href="#empresas">Empresas</a><a href="#labs">AI labs (EN)</a></div>
<h2 id="quem-grava">Ganhe gravando o que você já faz</h2><div class="cards">{mk(B2C)}</div>
<h2 id="empresas">Para empresas: vídeo da operação vira receita</h2><div class="cards">{mk(EMP)}</div>
<h2 id="labs" lang="en">For AI &amp; robotics labs</h2><div class="cards" lang="en">{mk(LAB)}</div></main>'''
open("blog/index.html","w").write(page("Blog da TATO · Vídeo do mundo real para IA, renda extra e dados para robótica", "Guias para ganhar dinheiro gravando tarefas, para empresas transformarem vídeo da operação em receita e, em inglês, para laboratórios que compram vídeo egocêntrico.", "/blog", idx, [ORG]))

faq = [("Precisa de algum equipamento?","Só o celular que você já tem e uma faixa de cabeça para prender o celular."),
       ("Quanto tempo leva cada vídeo?","Cerca de 1 minuto por tarefa. A revisão leva até 2 dias."),
       ("Como recebo?","Por minuto aprovado. O valor de cada tarefa aparece antes de você gravar, e o pagamento do piloto é combinado direto com a TATO."),
       ("Quem pode participar?","Maiores de 18 anos que façam tarefas com as mãos em casa ou no trabalho."),
       ("E a minha privacidade?","Você assina um termo que explica o uso. Rostos de terceiros, placas, telas e documentos são borrados antes de qualquer entrega, conforme a LGPD.")]
faq_html = "".join(f'<div class="box"><b>{q}</b><p style="margin:6px 0 0">{a}</p></div>' for q,a in faq)
ld_faq = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}
grav = f"""<section class="hero"><img src="/blog/img/hero.jpg" alt=""><div class="in"><div class="kicker" style="color:#ddd">Piloto TATO · vagas abertas</div><h1>Ganhe dinheiro gravando o que você já faz.</h1><p>Cozinha, oficina, obra, estoque. Grave cerca de 1 minuto com o celular na testa e receba por minuto aprovado.</p><p style="margin-top:22px"><a class="btn cash" href="{MAIL}">Quero participar</a></p></div></section>
<main class="wrap" style="max-width:960px">
<h2 style="margin-top:0">Como funciona</h2>
<div class="steps3"><div class="box"><b>1</b>Escolha uma tarefa e assista ao vídeo de exemplo.</div><div class="box"><b>2</b>Prenda o celular na testa e grave cerca de 1 minuto.</div><div class="box"><b>3</b>Envie. Aprovado, o valor entra no seu saldo.</div></div>
<h2>Tarefas abertas no piloto</h2>
<div class="grid-img">
<figure><img src="/blog/img/t-massa.jpg" alt="" loading="lazy"><figcaption>Cortar massa</figcaption></figure>
<figure><img src="/blog/img/t-cafe.jpg" alt="" loading="lazy"><figcaption>Café com leite</figcaption></figure>
<figure><img src="/blog/img/t-parafusos.jpg" alt="" loading="lazy"><figcaption>Separar parafusos</figcaption></figure>
<figure><img src="/blog/img/t-oleo.jpg" alt="" loading="lazy"><figcaption>Óleo no motor</figcaption></figure>
<figure><img src="/blog/img/t-furadeira.jpg" alt="" loading="lazy"><figcaption>Furadeira</figcaption></figure>
<figure><img src="/blog/img/t-estoque.jpg" alt="" loading="lazy"><figcaption>Conferir estoque</figcaption></figure>
</div>
<h2>Perguntas frequentes</h2>{faq_html}
<div class="cta"><h3>Entre no piloto</h3><p>Mande seu nome, cidade e o que você faz no dia a dia. A gente responde com o convite do app.</p><div><a class="btn cash" href="{MAIL}">Quero participar</a></div></div>
<h2>Leia também</h2><div class="cards">{cards}</div>
</main>
<script>(function(){{try{{var m=location.search.match(/ref=([a-z0-9_-]+)/i);var r=m?m[1].toLowerCase():localStorage.getItem('tato_ref');if(m)localStorage.setItem('tato_ref',r);if(!r)return;document.querySelectorAll('a[href^="mailto:"]').forEach(function(a){{a.href=a.href+'%0AC%C3%B3digo%20de%20indica%C3%A7%C3%A3o%3A%20'+encodeURIComponent(r)}});}}catch(e){{}}}})();</script>"""
open("gravar.html","w").write(page("Ganhe dinheiro gravando tarefas · TATO", "Grave cerca de 1 minuto de tarefas do seu dia a dia com o celular na testa e receba por minuto aprovado. Vagas abertas no piloto da TATO.", "/gravar", grav, [ld_faq], "/blog/img/hero.jpg"))


parc = f"""<section class="hero"><img src="/blog/img/parceiros.jpg" alt=""><div class="in"><div class="kicker" style="color:#ddd">Programa de parceiros</div><h1>Indique quem grava. Ganhe junto.</h1><p>Para criadores de conteúdo que falam de renda extra, rotina e trabalho. Você indica, a pessoa grava, você recebe por cada indicado ativo.</p><p style="margin-top:22px"><a class="btn cash" href="mailto:contato@tatodata.com?subject=Quero%20ser%20parceiro%20TATO&body=Nome%3A%0A%40%20do%20Instagram%2FTikTok%3A%0ASeguidores%3A">Quero ser parceiro</a></p></div></section>
<main class="wrap" style="max-width:960px">
<h2 style="margin-top:0">Como funciona</h2>
<div class="steps3"><div class="box"><b>1</b>Você recebe um link e um código só seus.</div><div class="box"><b>2</b>Seu público se cadastra pelo link e grava tarefas no app da TATO.</div><div class="box"><b>3</b>Você ganha uma comissão por cada indicado ativo, com bônus por metas.</div></div>
<div class="box"><b>O que é um indicado ativo?</b><p style="margin:6px 0 0">Alguém que entrou pelo seu link ou código e já tem vídeos aprovados. Assim você ganha por gente de verdade, e a gente paga por resultado, sem cadastro vazio.</p></div>
<h2>Por que divulgar a TATO</h2>
<ul><li><b>Valor antes de gravar:</b> seu público vê quanto cada tarefa paga antes de começar.</li><li><b>Tarefas de trabalho, não só de casa:</b> cozinha, oficina, obra, estoque.</li><li><b>Privacidade levada a sério:</b> termo claro, rostos de terceiros borrados, LGPD.</li><li><b>Acompanhamento:</b> a gente te mostra quantos indicados você tem e quantos estão ativos.</li></ul>
<h2>Quem pode ser parceiro</h2>
<p>Criadores de renda extra, trabalho online, rotina de casa, maternidade, oficina, gastronomia e construção. Não exigimos um número mínimo de seguidores: o que importa é a confiança do seu público.</p>
<div class="cta"><h3>Vamos conversar?</h3><p>Mande seu @ e a gente te responde com o seu link e os valores do programa.</p><div><a class="btn cash" href="mailto:contato@tatodata.com?subject=Quero%20ser%20parceiro%20TATO&body=Nome%3A%0A%40%20do%20Instagram%2FTikTok%3A%0ASeguidores%3A">Quero ser parceiro</a></div></div>
</main>"""
open("parceiros.html","w").write(page("Programa de parceiros · TATO", "Indique pessoas para gravar tarefas no app da TATO e ganhe comissão por cada indicado ativo, com bônus por metas.", "/parceiros", parc, None, "/blog/img/parceiros.jpg"))

sm = ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in ["/","/labs","/gravar","/parceiros","/blog"]+["/blog/"+p["slug"] for p in POSTS]:
    sm.append(f"<url><loc>{SITE}{u}</loc></url>")
sm.append("</urlset>")
open("sitemap.xml","w").write("\n".join(sm)+"\n")
print("ok")
