// Página para o Francis: as duas escolhas em aberto, lado a lado, e as peças do site de hoje no visual novo.
import { contexto, pagina } from './comum.mjs';
import { papeis, planos } from './partes.mjs';

export function opcoes() {
  const c = contexto('pt-BR'); const outros = ['en-US', 'ar-SA', 'ja-JP'].map(contexto);
  const T = c.T;
  const conversa = (x, app) => `<figure lang="${x.cod}" dir="${x.dir}"><figcaption lang="pt-BR" dir="ltr">${app}</figcaption>${x.conversa}</figure>`;
  const corpo = `<main class="op">
<section><div class="m"><h1>O que falta você escolher</h1><p class="txt">São duas escolhas. Depois delas, as peças que o site já tem hoje, no visual novo, para você conferir que nada saiu.</p></div></section>

<section class="pap"><div class="m"><h2>1. “Cada um vê o que precisa”</h2>
<h3 class="rot">Com a linha (é a minha escolha, e já está na página)</h3>${papeis(c)}
<h3 class="rot">Sem a linha</h3>${papeis(c, false).replaceAll('data-grupo="g', 'data-grupo="h')}
<p class="txt">A linha repete a dos planos, e as duas seções passam a parecer da mesma casa. No celular ela também ajuda: sem ela, os quatro papéis em duas colunas encostam um no outro.</p></div></section>

<section class="pre"><div class="m"><h2>2. Planos com a faixa do tempo</h2><p class="txt">A ideia da proposta 3, no chão da maquete. Trinta traços são os 30 dias para conhecer, a barra única é uma obra por vez e as barras juntas são várias obras. A página de início continua sem ela até você decidir.</p>${planos(c, true)}</div></section>

<section class="pecas"><div class="m"><h2>As peças que continuam</h2>
<h3 class="rot">Menu de idiomas: os 29, com a bandeira e o nome de cada um</h3><div class="janela idiomas solta">${c.idiomas('index')}</div>
<h3 class="rot">A conversa do “antes”: o aplicativo de cada país, como hoje</h3><div class="convs">${conversa(c, 'Brasil: WhatsApp')}${conversa(outros[0], 'Estados Unidos: mensagens')}${conversa(outros[1], 'Arábia Saudita: WhatsApp')}${conversa(outros[2], 'Japão: LINE')}</div>
<h3 class="rot">Atendimento pelo país do visitante</h3><div class="ats"><div><p class="txt">Brasil e os países do WhatsApp: o botão abre o WhatsApp.</p><a class="sup solta" href="${c.zap}" ${c.fora}>${c.suporte.match(/<svg[\s\S]*?<\/svg>/)[0]}<span>${T('whatsapp.tooltip')}</span></a></div><div lang="en-US"><p class="txt" lang="pt-BR">Estados Unidos, Canadá, França e outros: a conversa com o Max, com o WhatsApp ao lado.</p>${outros[0].painelMax()}</div><div lang="ja-JP"><p class="txt" lang="pt-BR">Japão, Coreia, Taiwan e outros: só a conversa com o Max.</p>${outros[2].painelMax()}</div></div>
<h3 class="rot">Aviso de cookies: recusar é tão fácil quanto aceitar</h3>${c.avisoCookies('style="position:static;margin:0"')}
<h3 class="rot">Convite de saída: uma vez por visita, sem desconto e sem contagem</h3><div class="janela convite"><p class="jt">${T('popup.faixa')}</p><h2>${T('popup.title')}</h2><p class="txt">${T('popup.texto')}</p>${c.botao(T('popup.cta'))}<p class="legenda">${T('popup.lojas')}</p><div>${c.lojas}</div></div>
<h3 class="rot">Endereço que não existe</h3><div class="nada">${c.maquete('lote')}<h2>${T('naoEncontrado.titulo')}</h2><p class="txt">${T('naoEncontrado.texto')}</p><a class="b" href="index.html">${T('naoEncontrado.inicio')}</a></div>
</div></section></main>`;
  pagina('opcoes', c, { titulo: 'Opções e peças do site novo', corpo, em3d: true });
}
