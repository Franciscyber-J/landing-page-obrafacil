// Página para o Francis: os três aparelhos e as peças do site de hoje no visual novo.
import { contexto, pagina } from './comum.mjs';

export function opcoes() {
  const c = contexto('pt-BR'); const outros = ['en-US', 'ar-SA', 'ja-JP'].map(contexto);
  const T = c.T;
  const conversa = (x, app) => `<figure lang="${x.cod}" dir="${x.dir}"><figcaption lang="pt-BR" dir="ltr">${app}</figcaption>${x.conversa}</figure>`;
  const corpo = `<main class="op">
<section><div class="m"><h1>As peças que continuam</h1><p class="txt">Nada saiu: estas são as peças que o site já tem hoje, no visual novo. As duas escolhas que estavam aqui já foram feitas por você: a linha dos papéis ficou e a faixa de tempo dos planos saiu.</p></div></section>

<section class="pecas"><div class="m"><h2>Os três aparelhos</h2><p class="txt">Quem abre no iPhone vê o iPhone, quem abre no Android vê o Android e quem abre no computador vê o notebook com o celular. Na barra do alto, “Ver como” mostra os três em qualquer tela.</p>
<div class="tri tres"><figure>${c.fone('etapas', '', 'pilula')}<figcaption>iPhone</figcaption></figure><figure>${c.fone('etapas', '', 'furo')}<figcaption>Android</figcaption></figure></div><figure class="so-pc">${c.nota('pc_etapas', '')}<figcaption>Computador</figcaption></figure>
<h3 class="rot">Menu de idiomas: os 29, com a bandeira e o nome de cada um</h3><div class="janela idiomas solta">${c.idiomas('index')}</div>
<h3 class="rot">A conversa do “antes”: o aplicativo de cada país, como hoje</h3><div class="convs">${conversa(c, 'Brasil: WhatsApp')}${conversa(outros[0], 'Estados Unidos: mensagens')}${conversa(outros[1], 'Arábia Saudita: WhatsApp')}${conversa(outros[2], 'Japão: LINE')}</div>
<h3 class="rot">Atendimento pelo país do visitante</h3><div class="ats"><div><p class="txt">Brasil e os países do WhatsApp: o botão abre o WhatsApp.</p><a class="sup solta" href="${c.zap}" ${c.fora}>${c.suporte.match(/<svg[\s\S]*?<\/svg>/)[0]}<span>${T('whatsapp.tooltip')}</span></a></div><div lang="en-US"><p class="txt" lang="pt-BR">Estados Unidos, Canadá, França e outros: a conversa com o Max, com o WhatsApp ao lado.</p>${outros[0].painelMax()}</div><div lang="ja-JP"><p class="txt" lang="pt-BR">Japão, Coreia, Taiwan e outros: só a conversa com o Max.</p>${outros[2].painelMax()}</div></div>
<h3 class="rot">Aviso de cookies: recusar é tão fácil quanto aceitar</h3>${c.avisoCookies('style="position:static;margin:0"')}
<h3 class="rot">Convite de saída: uma vez por visita, sem desconto e sem contagem</h3><div class="janela convite"><p class="jt">${T('popup.faixa')}</p><h2>${T('popup.title')}</h2><p class="txt">${T('popup.texto')}</p>${c.botao(T('popup.cta'))}<p class="legenda">${T('popup.lojas')}</p><div>${c.lojas}</div></div>
<h3 class="rot">Endereço que não existe</h3><div class="nada">${c.maquete('lote')}<h2>${T('naoEncontrado.titulo')}</h2><p class="txt">${T('naoEncontrado.texto')}</p><a class="b" href="index.html">${T('naoEncontrado.inicio')}</a></div>
</div></section></main>`;
  pagina('opcoes', c, { titulo: 'Peças do site novo', corpo });
}
