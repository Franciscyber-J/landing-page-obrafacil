// Gera docs/previas/analise_site/index.html (a análise com menu). Uso: node docs/previas/analise_site/gerador/analise.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)); const base = path.join(aqui, '..');
const dim = JSON.parse(fs.readFileSync(path.join(aqui, 'dimensoes.json'), 'utf8'));
const img = (n, alt, cls = '') => { const [w, h] = dim[n]; return `<button class="foto ${cls}" type="button" data-z="${n}" aria-label="Ampliar: ${alt}"><img loading="lazy" src="img/${n}.webp" alt="${alt}" width="${w}" height="${h}"></button>`; };

const MOTIVOS = [
  ['Tudo vira cartão', 'm-cartoes', 'Página inicial no celular, em colunas: os 36 cartões numerados',
    'A página inicial tem 36 caixas de canto redondo, uma embaixo da outra. Pergunta é cartão, papel é cartão, depoimento é cartão, recurso é cartão. Quando tudo tem a mesma forma, nada é importante, e é assim que as ferramentas de IA montam página.',
    'Some a caixa. O que separa é linha fina e espaço. Só o plano PRO fica contornado, porque é o único que precisa chamar.'],
  ['A abertura é a receita pronta', 'm-abertura', 'Abertura atual do site no computador',
    'Selo com bolinha verde em cima, título em duas cores, pílulas, dois botões, três selos de loja e três celulares tortos. É a mesma abertura de muito aplicativo: trocando o nome, serviria para um banco ou para uma academia.',
    'A abertura passa a ser uma casa em obra, cortada ao meio como no projeto. Ninguém confunde com outro ramo.'],
  ['Luz borrada, vidro e degradê', 'm-luzes', 'Abertura escura e cartão de depoimento, com as luzes borradas azul e laranja',
    'Mancha azul em cima, mancha laranja embaixo, atrás da abertura e dentro de cada painel azul: depoimento, plano PRO, chamada final, aviso de saída, Termos e Modelos. É enfeite que não diz nada da obra.',
    'Cor chapada. O azul-marinho da marca vira a terra onde a casa está apoiada.'],
  ['Não aparece obra nenhuma', 'm-fita', 'As duas fitas zebradas cruzadas da página inicial',
    'Num site de obra, a única coisa de canteiro são duas fitas zebradas cruzadas, passando sem parar. Não tem parede, laje, escora, bloco nem gente trabalhando.',
    'Laje com lajota, escora, bloco assentado, ferro de espera, prumo, caixa d’água. Quem é da obra reconhece cada peça.'],
  ['Toda seção começa igual', 'm-ritmo', 'Os seis títulos da página, todos com a mesma barrinha laranja em cima',
    'Seis seções seguidas com a mesma barrinha laranja, o mesmo título e a mesma entrada subindo. Em quatro títulos do site, metade da frase fica laranja em degradê. O olho aprende o truque na segunda vez.',
    'Cada seção tem o seu próprio desenho. Título numa cor só. A animação aparece em poucos lugares, e cada uma mostra alguma coisa.'],
  ['Pílula e botão laranja demais', 's-chamada-antes-pc-claro', 'Chamada final e rodapé de hoje',
    'São 20 formas de pílula e 6 botões laranja “Começar grátis” na mesma página, mais o do topo. Quando todo pedido grita, nenhum é ouvido. E é o que você já disse que não gosta: fundo cheio.',
    'Botão de contorno. O laranja fica só na borda do principal, na linha de pedreiro, no prumo e nas medidas.'],
  ['As telas do app não dão para ler', 'm-recursos', 'Seção de recursos no computador: celular pequeno e muito azul vazio',
    'A melhor prova do site são as telas reais, e elas aparecem pequenas, tortas e cortadas. Na parte dos recursos, o computador mostra três alturas de tela de azul quase vazio, com um celular de letra miúda ao lado.',
    'As telas ficam retas e com o pedaço importante ampliado, do jeito que o projeto amplia um detalhe. Dá para ler o saldo, o medido e o que pode pagar.'],
  ['Número onde não existe ordem', 'm-numeros', 'Listas numeradas de hoje',
    '“01, 02, 03” nos pontos do cliente e “1, 2, 3, 4” em Gestor, Engenheiro, Equipe e Cliente. Não é passo a passo nem classificação, então o número é só enfeite.',
    'O número só aparece quando serve: no desenho da casa, 1 a 4 ligam cada parte da obra à tela do app.'],
];
const BOM = ['<b>As telas são reais</b> e no idioma de quem visita.', '<b>A conversa do “antes” no WhatsApp.</b> É a ideia mais forte da página, e continua igual.', '<b>O texto.</b> Direto, sem promessa exagerada. Não mudei nenhuma palavra.', '<b>Os preços claros</b>, com a conta do anual e do mensal à vista.', '<b>A folha do diário nos Modelos grátis.</b> É a parte com mais cara de obra de hoje.', '<b>Claro, escuro, 29 idiomas e contraste.</b> A base técnica é boa. O problema é o desenho, não o funcionamento.'];

const PAGINAS = [
  ['Página inicial', ['s-abertura-antes-pc-claro'], 'É onde estão quase todos os motivos da lista. No celular ela tem 15 mil pontos de altura, umas 18 telas de rolagem.', 'Redesenho completo, já pronto na proposta.'],
  ['Preços', ['s-precos-antes-pc-claro'], 'Cartão branco, cartão contornado e cartão azul com degradê, com selo laranja cheio. Os três planos não se comparam linha com linha, e o Grátis fica com um buraco branco no meio.', 'Um quadro só. Obras, relatórios e espaço na mesma linha nos três planos. O PRO ganha contorno e o selo fica só com borda. Já pronto na proposta.'],
  ['Central de Ajuda', ['p-ajuda', 'p-ajuda2'], 'Palavrinha em maiúscula em cima, “Como podemos ajudar?” com uma palavra laranja, tudo centralizado e, embaixo, a grade de quadradinhos com ícone. É a página com mais cara de modelo pronto depois da inicial. Fotografei com os artigos do seu projeto, porque daqui não abre o banco de dados.', 'A busca no alto, alinhada ao texto, e os assuntos em lista de índice, como sumário de manual. Os artigos com passo a passo já funcionam bem e mudam pouco.'],
  ['Termos e Política', ['p-termos', 'p-termos-cel'], 'O texto corrido e o índice ao lado estão bons. O que destoa é o painel azul com degradê no alto, com um botão laranja dentro.', 'Título grande sobre fundo liso, data e versão embaixo. O aviso de versão nova em uma linha com contorno.'],
  ['Modelos grátis', ['p-modelos', 'p-modelos-cel'], 'A folha do diário desenhada é ótima. Ela perde força porque vem depois de mais um painel azul com degradê e título em duas cores.', 'A folha sobe para a abertura e vira a imagem principal da página.'],
  ['Menu', ['p-menu-cel'], 'A barra flutuante em cápsula é outra marca de modelo pronto. No celular, o menu abre com 29 pílulas de bandeira, e a pessoa vê bandeira antes de ver o “Entrar”.', 'Barra simples, encostada no alto. No celular, os links primeiro, “Entrar” logo abaixo e o idioma numa linha só, que abre a lista.'],
  ['Rodapé', ['s-chamada-antes-pc-claro'], 'Correto, mas solto: fundo cinza claro, títulos em maiúscula laranja e o logotipo dentro de uma pílula branca.', 'Vira a terra do desenho: o lote da próxima obra está apoiado nele. Já pronto na proposta.'],
  ['Começar grátis', ['p-saida-cel'], 'O botão não abre uma página do site. No celular vai para a loja do aparelho e no computador para o cadastro do app. Isso está certo e não muda. O aviso de saída repete o painel azul com degradê e a faixa laranja.', 'O mesmo aviso, em fundo liso e com botão de contorno. O destino dos botões e a medição continuam os mesmos.'],
  ['Outros idiomas', ['p-ingles', 'p-arabe'], 'Funciona bem, inclusive da direita para a esquerda. A palavra laranja cai em lugar estranho: no inglês, o “in” sobra sozinho no fim da linha.', 'Sem palavra colorida, o problema some. Testei a abertura nova em português, inglês, árabe, hebraico, alemão, húngaro e japonês.'],
];

const SECOES = [
  ['abertura', 'Abertura', 'Metade da casa pronta, metade em obra, e tracejado o que falta. Os números 1 a 4 trocam a tela do app: cronograma, diário, financeiro e cliente.'],
  ['cliente', 'O cliente acompanha', 'A mesma conversa e o mesmo portal, agora um de cada lado do texto: antes, a virada e depois.'],
  ['recursos', 'Recursos', 'O pedaço da tela que importa, ampliado como detalhe de projeto. As quatro funções menores ficam numa linha só.'],
  ['equipe', 'Quem usa', 'Quatro cartões numerados viram as pessoas da obra, em pé na mesma laje.'],
  ['depoimentos', 'Depoimentos', 'Os cinco depoimentos continuam, palavra por palavra. O mais forte fica grande.'],
  ['precos', 'Preços', 'Os três planos num quadro só, comparados na mesma linha. Mesmos valores, mesmos textos.'],
  ['perguntas', 'Perguntas', 'Onze caixas viram uma lista com linhas. Mais fácil de correr o olho.'],
  ['chamada', 'Chamada final e rodapé', 'O lote vazio, com o gabarito e a linha esticada, e a casa ainda tracejada: a próxima obra.'],
];
const par = (id, nome) => ['pc', 'cel'].flatMap((a) => ['claro', 'escuro'].map((t) => `<div class="par ${a}" data-a="${a}" data-t="${t}"${a === 'pc' && t === 'claro' ? '' : ' hidden'}><figure><figcaption>Hoje</figcaption>${img(`s-${id}-antes-${a}-${t}`, `${nome} hoje`, 'corte')}</figure><figure><figcaption>Proposta</figcaption>${img(`s-${id}-depois-${a}-${t}`, `${nome} na proposta`, 'corte')}</figure></div>`)).join('');

const ORDEM = [['motivos', 'Por que parece feito por IA', 'Os 8 motivos, do mais pesado ao mais leve, e o que está bom'], ['paginas', 'Página por página', 'O que vi em cada parte do site e o que faria nela'], ['antes-depois', 'Antes e depois', 'A página inicial e os preços, seção por seção'], ['icone', 'Ícone da aba', 'O novo e o de hoje, em aba clara e escura'], ['decisoes', 'O que depende de você', 'Cinco decisões, com a minha recomendação']];
const vista = (id, titulo, intro, corpo) => { const i = ORDEM.findIndex((o) => o[0] === id); const p = ORDEM[i + 1]; return `<section id="${id}" data-vista hidden><div class="m"><a class="b volta" href="#menu">Voltar ao menu</a><h1>${titulo}</h1><p class="txt intro">${intro}</p></div>${corpo}<div class="m fimv"><a class="b" href="#menu">Voltar ao menu</a>${p ? `<a class="b p" href="#${p[0]}">Seguir para: ${p[1]}</a>` : '<a class="b p" href="proposta/index.html">Abrir a proposta</a>'}</div></section>`; };
const aba = (tema) => `<div class="nav ${tema}" role="img" aria-label="Duas abas do navegador em tema ${tema}: ícone de hoje e ícone novo"><div class="abas"><span class="aba"><img src="img/favicon-antigo.webp" alt="" width="16" height="16">Hoje</span><span class="aba on"><img src="img/favicon-novo-${tema}.svg" alt="" width="16" height="16">Novo</span></div><div class="end">appobrafacil.expertbr.com</div></div>`;
const grande = (tema) => `<div class="lupa ${tema}"><figure><img src="img/favicon-antigo.webp" alt="Ícone de hoje ampliado" width="96" height="96"><figcaption>Hoje</figcaption></figure><figure><img src="img/favicon-novo-${tema}.svg" alt="Ícone novo ampliado" width="96" height="96"><figcaption>Novo</figcaption></figure></div>`;

const html = `<!doctype html>
<html lang="pt-BR" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Análise do site ObraFácil</title>
<meta name="claude:viewport-fit-sides" content="cover"><meta name="claude:search" content="Análise do site do ObraFácil: por que ele parece feito por IA, o que muda em cada página e uma proposta de desenho novo. Tem menu, imagens de antes e depois que abrem ampliadas, o ícone novo da aba e as decisões que faltam. Desenho de casa em corte, azul-marinho e laranja.">
<script>(function(){var t=null;try{t=localStorage.getItem('analise:tema')}catch(e){}if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)})()</script>
<link rel="icon" href="img/favicon-novo.svg" type="image/svg+xml"><link rel="stylesheet" href="analise.css"></head><body>
<header class="barra"><div class="m"><a href="#menu" class="logo" aria-label="Menu da análise"><img class="c" src="proposta/img/logo.webp" alt="ObraFácil" width="420" height="95"><img class="e" src="proposta/img/logo-escuro.webp" alt="ObraFácil" width="420" height="95"></a><button class="tema" type="button" id="tema">Claro ou escuro</button></div></header>
<main>
<section id="menu" data-vista><div class="m"><h1>Por que o site parece feito por IA, e como fica com cara de estúdio</h1>
<p class="txt intro">Sua impressão está certa, e dá para apontar o motivo: o site foi montado com as peças que toda ferramenta usa, e nada nele é de obra. A proposta troca isso por uma ideia só: <b>o site é a obra em corte</b>. Nada mudou no site. Só muda depois do seu sim.</p>
<div class="acoes"><a class="b p" href="proposta/index.html">Abrir a proposta e navegar</a><a class="b" href="#antes-depois">Ver antes e depois</a></div></div>
<div class="m dupla"><figure><figcaption>Hoje</figcaption>${img('m-abertura', 'Abertura de hoje')}</figure><figure><figcaption>Proposta</figcaption>${img('s-abertura-depois-pc-claro', 'Abertura da proposta')}</figure></div>
<nav class="m partes" aria-label="Partes da análise">${ORDEM.map(([id, t, d]) => `<a href="#${id}"><b>${t}</b><span>${d}</span></a>`).join('')}</nav></section>

${vista('motivos', 'Por que parece feito por IA', 'Em ordem de peso. Toque em qualquer imagem para ampliar.', `<ol class="m motivos">${MOTIVOS.map(([t, f, alt, hoje, fica], i) => `<li${i === 0 ? ' class="largo"' : ''}><div>${img(f, alt, f.startsWith('s-') ? 'corte' : '')}</div><div class="dizer"><h2><i>${i + 1}</i>${t}</h2><p class="txt">${hoje}</p><p class="fica"><b>Na proposta:</b> ${fica}</p></div></li>`).join('')}</ol>
<div class="m letra"><h2>E a letra?</h2><div class="am"><p style="font-family:var(--bri)">A obra inteira num lugar só</p><span>Hoje: Bricolage Grotesque, com Manrope no texto. É bonita, e por isso mesmo virou uma das mais usadas em página gerada por IA.</span></div><div class="am"><p>A obra inteira num lugar só</p><span>Proposta: Sofia Sans, da família das letras de placa e de desenho técnico. Uma letra só no site inteiro, com alfabeto grego e russo incluídos. Árabe, hebraico, hindi, japonês, coreano, chinês e tailandês continuam com as de hoje.</span></div></div>
<div class="terra"><div class="m bom"><h2>O que está bom e fica</h2><ul>${BOM.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>`)}

${vista('paginas', 'Página por página', 'O que vi em cada parte e o que faria nela. As páginas de dentro só seriam desenhadas depois de você aprovar a direção.', `<div class="m paginas">${PAGINAS.map(([t, fs_, h, d]) => `<article><div class="fts n${fs_.length}">${fs_.map((f) => img(f, `${t} hoje`, /-cel$/.test(f) ? 'cel corte' : 'corte')).join('')}</div><div><h2>${t}</h2><p class="txt">${h}</p><p class="fica"><b>Como ficaria:</b> ${d}</p></div></article>`).join('')}</div>`)}

${vista('antes-depois', 'Antes e depois', 'Os textos, preços e telas são os mesmos de hoje. Só o desenho muda. Toque na imagem para ver inteira.', `<div class="m esc"><div class="seg" role="group" aria-label="Aparelho"><button type="button" data-ap="pc" aria-pressed="true">Computador</button><button type="button" data-ap="cel" aria-pressed="false">Celular</button></div><div class="seg" role="group" aria-label="Tema"><button type="button" data-te="claro" aria-pressed="true">Claro</button><button type="button" data-te="escuro" aria-pressed="false">Escuro</button></div></div>
<div class="m secoes">${SECOES.map(([id, t, d]) => `<article><h2>${t}</h2><p class="txt">${d}</p>${par(id, t)}</article>`).join('')}</div>
<div class="terra"><div class="m bom"><h2>O que se mexe</h2><ul><li><b>A casa sobe do chão</b> uma vez, quando a página abre: fundação, laje, parede, telhado.</li><li><b>O prumo balança e para</b> no lugar certo.</li><li><b>Os números da casa</b> trocam a tela do celular.</li><li><b>A linha do gabarito é esticada</b> no lote do fim da página.</li><li><b>O contorno do botão se enche</b> de baixo para cima no toque.</li><li><b>Com “reduzir movimento” ligado</b> no aparelho, fica tudo parado e completo.</li></ul></div></div>
<div class="m abre3"><h2>Abrir a proposta em outro idioma</h2><div class="acoes"><a class="b p" href="proposta/index.html">Português</a><a class="b" href="proposta/en.html" lang="en">English</a><a class="b" href="proposta/ar.html" lang="ar">العربية</a></div></div>`)}

${vista('icone', 'Ícone da aba', 'O ícone de hoje tem um quadrado branco atrás, que aparece na aba escura. O novo é só o símbolo e clareia sozinho quando o navegador está escuro. Ele já está pronto, em outra parte do trabalho, e também espera a publicação.', `<div class="m icones"><div><h2>Navegador claro</h2>${aba('claro')}${grande('claro')}</div><div><h2>Navegador escuro</h2>${aba('escuro')}${grande('escuro')}</div></div>`)}

${vista('decisoes', 'O que depende de você', 'Cinco respostas e eu sigo. Se concordar com tudo, basta dizer “pode seguir com as recomendações”.', `<ol class="m decisoes">
<li><h2>Aprovar a direção da obra em corte?</h2><p class="txt">Em outubro você recusou a “placa de obra”, com faixa grossa, canto reto e letra toda maiúscula. Esta é outra coisa: traço fino, canto suave, letra normal e um desenho no lugar da placa.</p><p class="fica"><b>Recomendo:</b> aprovar. Se algum detalhe do desenho incomodar, mudo o detalhe sem trocar a ideia.</p></li>
<li><h2>“Começar grátis” também só de contorno?</h2><p class="txt">É o seu gosto, e está assim na proposta. O risco é real: botão cheio costuma chamar mais o clique, e este é o botão que traz cadastro.</p><p class="fica"><b>Recomendo:</b> contorno em tudo, comparando os cliques de 30 dias antes e 30 dias depois. Se cair, encho só esse botão.</p></li>
<li><h2>Você tem fotos reais de obra?</h2><p class="txt">A proposta funciona sem foto. Com foto de verdade, a parte dos depoimentos fica mais forte. Foto de banco de imagem eu não usaria.</p>
<div class="lugar"><div><p>“Fazer o RDO no fim do dia levava 1 hora no Word. Agora faço em 5 minutos pelo celular ainda no canteiro.”</p><small>Roberto F., Empreiteiro</small></div><div class="vao"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L100 100M100 0L0 100"/></svg><span>Lugar da foto</span></div></div>
<p class="txt">Eu precisaria de 3 a 5 fotos de obras suas: deitadas, com 2.400 pontos de largura ou mais, de dia, com gente trabalhando ou um detalhe bem feito. E a autorização do dono da casa e de quem aparece.</p><p class="fica"><b>Recomendo:</b> não esperar por elas. Entram depois, no lugar marcado.</p></li>
<li><h2>Logotipo claro no fundo escuro?</h2><p class="txt">Hoje, no tema escuro, o logotipo fica dentro de uma pílula branca, porque o azul some no escuro. Na proposta, o desenho é o mesmo, com “Obra” em branco e o símbolo no azul claro do ícone novo da aba.</p><p class="fica"><b>Recomendo:</b> sim. O logotipo do tema claro não muda.</p></li>
<li><h2>Trocar tudo de uma vez ou em partes?</h2><p class="txt">Se só a página inicial mudar, a Central e os Termos ficam com o visual antigo por alguns dias.</p><p class="fica"><b>Recomendo:</b> uma troca só, com o site inteiro pronto e conferido nos 29 idiomas. Endereços, textos, buscas no Google e medição continuam os mesmos.</p></li></ol>`)}
</main>
<dialog id="z" aria-label="Imagem ampliada"><div class="zb"><button type="button" id="zt" class="b">Ver a outra</button><button type="button" id="zz" class="b">Aproximar</button><button type="button" id="zf" class="b p">Fechar</button></div><div class="zc"><img id="zi" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></div></dialog>
<script src="analise.js"></script></body></html>`;
fs.writeFileSync(path.join(base, 'index.html'), html); console.log('index', Math.round(html.length / 1024), 'KB');
