# Conteúdo extra do blog: organização, resumos (GEO), FAQs e artigos para empresas e labs.
# Executado dentro de build_blog.py (usa SITE, POSTS, CTA).

ORG = {"@context":"https://schema.org","@type":"Organization","name":"TATO","alternateName":"TATO Data","url":SITE,
       "logo":SITE+"/tato-logo.png","email":"contato@tatodata.com",
       "description":"TATO collects and licenses real-world video from Brazil (first-person, fixed-camera and dashcam) as training data for AI and robotics, with consent and LGPD-aligned anonymization.",
       "areaServed":"BR","address":{"@type":"PostalAddress","addressLocality":"Rio de Janeiro","addressCountry":"BR"},
       "sameAs":["https://www.instagram.com/tatodata.ai/"]}

TLDR = {
 "ganhar-dinheiro-gravando-tarefas":"Dá para ganhar dinheiro gravando tarefas do dia a dia com o celular preso na testa. Empresas de IA pagam por minuto de vídeo aprovado porque robôs aprendem vendo mãos humanas trabalhando.",
 "quanto-paga-gravar-videos-para-ia":"O pagamento é pelo tempo de vídeo aprovado, não pelo tempo gasto gravando. Reportagens apontam valores reais entre R$ 20 e R$ 25 por hora validada; na TATO, o valor por minuto aparece em cada tarefa antes de gravar.",
 "como-gravar-video-celular-na-testa":"Mãos no centro da imagem, celular firme na testa, boa luz e uma tarefa completa por vídeo. Esses quatro pontos evitam a maioria das recusas.",
 "por-que-empresas-de-ia-pagam-por-videos":"Robôs e sistemas de IA física aprendem com demonstrações humanas, e vídeo em primeira pessoa de trabalho real quase não existe na internet. Por isso empresas pagam para que ele seja gravado.",
 "renda-extra-trabalhando-com-as-maos":"Mecânicos, cozinheiros, pedreiros e estoquistas têm as tarefas mais raras e valiosas para treinar IA. Com permissão do local, dá para transformar a rotina de trabalho em renda extra.",
 "privacidade-lgpd-gravar-videos-ia":"Antes de gravar, confira para que o vídeo será usado, como pedir exclusão e se rostos de terceiros, telas e documentos são borrados. Na TATO, isso é feito antes de qualquer entrega, seguindo a LGPD.",
 "app-que-paga-para-gravar-videos":"Apps que pagam para gravar vídeos funcionam em quatro passos: escolher a tarefa, gravar em primeira pessoa, enviar e receber pelo tempo aprovado. Confira valor, forma de pagamento e termo antes de começar.",
 "trabalho-em-casa-pelo-celular":"Gravar tarefas é uma renda extra pelo celular para maiores de 18 anos, sem equipamento caro. Cada vídeo tem cerca de 1 minuto e o ideal é gravar o que você já faria de qualquer jeito.",
 "hub-capture-e-outros-apps-de-gravar-tarefas":"Hub Capture e apps parecidos seguem a mesma lógica: tarefa, gravação, revisão e pagamento. Compare moeda e taxas, tempo aprovado, tarefas disponíveis, clareza nas recusas e privacidade.",
}

FAQS = {
 "ganhar-dinheiro-gravando-tarefas":[
  ("É verdade que dá para ganhar dinheiro gravando tarefas?","Sim. Empresas que treinam robôs e sistemas de IA pagam por vídeos em primeira pessoa de tarefas reais. O pagamento é feito pelo tempo de vídeo aprovado."),
  ("Que tarefas posso gravar?","Tarefas com as mãos: cozinhar, cortar, lavar, organizar, consertar, montar. Tarefas de trabalho, como oficina e obra, costumam valer mais."),
  ("Preciso de equipamento?","Só do celular e de uma faixa de cabeça para prender o celular na testa.")],
 "quanto-paga-gravar-videos-para-ia":[
  ("Quanto paga gravar vídeos para IA?","Depende da plataforma e da tarefa. Reportagens apontam valores reais entre R$ 20 e R$ 25 por hora de vídeo validada. Na TATO, o valor por minuto aprovado aparece antes de você gravar."),
  ("Recebo pelo tempo que gravei?","Não. Você recebe pelos minutos aprovados na revisão. Gravar certo da primeira vez rende mais.")],
 "app-que-paga-para-gravar-videos":[
  ("Qual app paga para gravar vídeos?","Existem algumas plataformas, como o Hub Capture e a TATO. Todas pagam por vídeo de tarefas aprovado; compare valor, forma de pagamento e termos antes de escolher."),
  ("Como recebo o dinheiro?","Cada plataforma tem sua forma. Na TATO, o pagamento do piloto é por minuto aprovado e combinado direto com a equipe.")],
}

CTA_EMP = """<div class="cta"><h3>Sua operação já grava vídeo?</h3><p>Converse com a TATO sobre transformar as imagens que você já tem em receita, sem custo de entrada.</p><div><a class="btn cash" href="/">Ver como funciona</a></div></div>"""
CTA_LAB = """<div class="cta"><h3>Tell us what your models are missing</h3><p>Share the tasks, environments and volume you need. We reply with a sample plan.</p><div><a class="btn cash" href="mailto:miguel@tatodata.com?subject=Data%20request">Request a sample</a></div></div>"""

POSTS += [
 dict(slug="como-transformar-video-de-cameras-em-receita", aud="empresas", img="/blog/img/obra.jpg",
  title="Como transformar o vídeo das câmeras da sua empresa em receita",
  desc="Câmeras de frota, segurança e operação geram horas de vídeo que ficam paradas. Veja como esse material vira dado para IA, com consentimento e LGPD.",
  kicker="Para empresas", date="2026-12-05",
  tldr="Vídeo de frota, oficina, cozinha, armazém ou obra é escasso e procurado por empresas de IA e robótica. A TATO organiza consentimento, anonimização e entrega, e a empresa recebe pelo vídeo que já grava, sem custo de entrada.",
  faq=[("Que tipo de vídeo tem valor?","Imagens de trabalho real: veículos em rota, pessoas usando ferramentas, processos de produção, estoque e cozinha. Quanto mais variado e menos encenado, melhor."),
       ("Preciso comprar câmeras?","Não. O ponto de partida é o vídeo que você já grava. Em alguns casos, a TATO pode propor câmeras em primeira pessoa para tarefas específicas."),
       ("E a LGPD?","Funcionários e participantes assinam consentimento, e rostos de terceiros, placas, telas e documentos são borrados antes da entrega. O uso é limitado a treinar e avaliar modelos.")],
  body="""
<p class="lead">Toda empresa com câmeras gera vídeo todos os dias. Quase sempre ele é apagado depois de algumas semanas. Para empresas de IA e robótica, esse material é exatamente o que falta.</p>
<h2>Por que esse vídeo vale dinheiro</h2>
<p>Modelos de IA física aprendem vendo como o trabalho acontece de verdade: como um mecânico segura a ferramenta, como um caminhão se comporta numa estrada brasileira, como um estoque é conferido. Esse tipo de imagem quase não existe na internet, e menos ainda do Brasil.</p>
<h2>Quais operações se encaixam</h2>
<ul><li><b>Frotas:</b> videotelemetria e câmeras veiculares.</li><li><b>Oficinas e manutenção:</b> câmeras de bancada ou em primeira pessoa.</li><li><b>Cozinhas e food service:</b> preparo, montagem, limpeza.</li><li><b>Armazéns e varejo:</b> separação, conferência, reposição.</li><li><b>Obras e serviços de campo:</b> instalação, montagem, inspeção.</li></ul>
<h2>Como funciona com a TATO</h2>
<ol><li><b>Conversa inicial:</b> entendemos que câmeras você tem e que tipo de imagem gera.</li><li><b>Consentimento:</b> contrato com a empresa e termo para cada participante.</li><li><b>Curadoria e anonimização:</b> selecionamos os trechos úteis e borramos rostos de terceiros, placas, telas e documentos.</li><li><b>Receita:</b> a empresa recebe pelo vídeo licenciado, sem custo de entrada.</li></ol>
<p>Quer entender se a sua operação se encaixa? <a href="/">Veja como a TATO trabalha com empresas</a>.</p>
""" + CTA_EMP,
  sources=[("LGPD (Lei 13.709/2018)","https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm"),("EgoDex, Apple (arXiv)","https://arxiv.org/abs/2505.11709")]),
 dict(slug="videotelemetria-imagens-da-frota", aud="empresas", img="/blog/img/estoque.jpg",
  title="Videotelemetria: o que fazer com as imagens das câmeras da frota",
  desc="Além de segurança e gestão de motoristas, as imagens da videotelemetria podem virar dado para treinar IA de direção. Veja como e com quais cuidados.",
  kicker="Frotas", date="2026-12-05",
  tldr="As câmeras de videotelemetria gravam milhares de horas de estrada brasileira. Com consentimento e anonimização de placas e rostos, esse vídeo pode ser licenciado para treinar modelos de direção e de mundo, gerando receita extra para a frota.",
  faq=[("As imagens da frota podem ser vendidas?","Podem ser licenciadas para treinar IA, desde que a empresa tenha os direitos, os motoristas consintam e placas e rostos de terceiros sejam anonimizados."),
       ("Isso interfere no uso de segurança?","Não. A TATO trabalha com cópias selecionadas; o sistema de videotelemetria continua funcionando como antes.")],
  body="""
<p class="lead">Quem tem frota com videotelemetria usa as imagens para segurança, sinistros e gestão de motoristas. Depois, elas são apagadas. Há um uso a mais para elas.</p>
<h2>Por que estrada brasileira interessa à IA</h2>
<p>Modelos de direção e de "mundo" precisam ver situações variadas: motos entre faixas, lombadas, vias sem sinalização, chuva forte, cargas diferentes. Boa parte das bases de dados públicas vem dos Estados Unidos, da Europa e da Ásia. Imagens do Brasil cobrem situações que elas não têm.</p>
<h2>O que é necessário</h2>
<ul><li>Direitos claros sobre as imagens (contrato da empresa).</li><li>Consentimento dos motoristas.</li><li>Anonimização de placas, rostos de terceiros e telas antes da entrega.</li><li>Metadados básicos: data, região, tipo de veículo, condição do tempo.</li></ul>
<h2>Como a TATO ajuda</h2>
<p>A TATO cuida da curadoria, da anonimização e da entrega no formato que os laboratórios pedem. A frota recebe pelo vídeo licenciado, sem mudar sua operação.</p>
""" + CTA_EMP,
  sources=[("LGPD (Lei 13.709/2018)","https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm")]),
 dict(slug="egocentric-video-data-brazil", aud="labs", lang="en", img="/blog/img/oleo.jpg",
  title="Egocentric video data from Brazil: why it matters for physical AI",
  desc="Most egocentric datasets come from the US, Europe and Asia. Brazilian kitchens, workshops, sites and roads add tools, objects and workflows those datasets miss.",
  kicker="For AI labs", date="2026-12-05",
  tldr="TATO collects consented, anonymized first-person and operational video in Brazil: auto repair, commercial kitchens, construction, warehousing and fleets. It fills environment and tool gaps in existing egocentric datasets and is collected on demand to each lab's spec.",
  faq=[("What egocentric video does TATO offer?","First-person (head-mounted) video of skilled manual work, plus fixed-camera and dashcam footage from operating companies in Brazil, with per-clip metadata and optional annotations."),
       ("Is the data licensed for commercial training?","Yes. Every company signs a contract and every participant signs consent covering AI training and licensing. Faces of bystanders, plates, screens and documents are blurred before delivery."),
       ("Can TATO collect specific tasks?","Yes. A contributor app with paid tasks lets us collect specific tasks, environments and volumes to spec.")],
  body="""
<p class="lead">Physical AI learns from human demonstrations. The demonstrations available today come from a narrow slice of the world.</p>
<h2>The coverage gap</h2>
<p>Ego4D, the largest public egocentric benchmark, includes 3,670 hours from 931 camera wearers in 74 locations across 9 countries. Brazil is not among them. Newer efforts such as Apple's EgoDex focus on tabletop manipulation in controlled settings. Workplaces with Brazilian tools, vehicles and workflows are close to absent.</p>
<h2>What Brazil adds</h2>
<ul><li><b>Environments:</b> independent auto shops, commercial kitchens, informal construction, mixed-use warehouses.</li><li><b>Objects and tools:</b> local brands, improvised tools, different packaging and vehicles.</li><li><b>Workflows:</b> how skilled workers actually sequence tasks outside lab settings.</li></ul>
<h2>What TATO delivers</h2>
<ul><li>First-person video of real tasks, recorded with head-mounted phones or cameras.</li><li>Operational footage from fleet, security and production cameras.</li><li>Metadata on every clip (task, environment, duration, device), annotations on request.</li><li>Consent from every participant and LGPD-aligned anonymization.</li></ul>
<p>More on the offer: <a href="/labs">TATO for AI labs</a>.</p>
""" + CTA_LAB,
  sources=[("Ego4D (arXiv)","https://arxiv.org/abs/2110.07058"),("EgoDex, Apple (arXiv)","https://arxiv.org/abs/2505.11709")]),
 dict(slug="egocentric-data-provider-checklist", aud="labs", lang="en", img="/blog/img/parafusos.jpg",
  title="How to evaluate an egocentric data provider: a buyer's checklist",
  desc="Rights, consent, diversity, metadata and pilot terms: what to check before buying first-person video for robotics or world models.",
  kicker="For AI labs", date="2026-12-05",
  tldr="Before buying egocentric video, check commercial rights and per-participant consent, anonymization, environment and task diversity, metadata and formats, and whether the provider can run a small paid pilot to your spec.",
  faq=[("What is the most important thing to check?","Explicit commercial-use rights and consent for every participant and location. Research-only licenses cannot be used to train production models."),
       ("How should a pilot be structured?","Start with a small sample set to validate quality and format, then a first batch to spec, then scale at agreed volumes.")],
  body="""
<p class="lead">Egocentric video is now a core input for robot learning and world models. Providers vary widely in what they can legally and practically deliver.</p>
<h2>1. Rights and consent</h2>
<ul><li>Commercial license covering training and evaluation, not research only.</li><li>Consent from each person filmed and each company or property owner.</li><li>Clear deletion process and data retention terms.</li></ul>
<h2>2. Privacy</h2>
<ul><li>Bystander faces, license plates, screens and documents anonymized before delivery.</li><li>Compliance with the relevant law (LGPD in Brazil, GDPR in Europe).</li></ul>
<h2>3. Diversity</h2>
<ul><li>Number of distinct participants, locations and countries.</li><li>Real workplaces vs. staged home tasks.</li><li>Tool and object variety within each task.</li></ul>
<h2>4. Format and metadata</h2>
<ul><li>Resolution, frame rate, field of view and camera placement.</li><li>Per-clip manifests: task label, environment, duration, device.</li><li>Optional annotations: hands, objects, actions, segments.</li></ul>
<h2>5. Pilot terms</h2>
<ol><li>Sample set to check quality.</li><li>Paid pilot batch to spec with a feedback loop.</li><li>Scale with agreed volume and turnaround.</li></ol>
<p>TATO works this way for first-person and operational video from Brazil. <a href="/labs">See what we deliver</a>.</p>
""" + CTA_LAB,
  sources=[("Ego4D (arXiv)","https://arxiv.org/abs/2110.07058"),("LGPD (Lei 13.709/2018)","https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm")]),
]
