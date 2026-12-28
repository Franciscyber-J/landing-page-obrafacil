import { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './components/Home';
import AjudaPagina from './components/ajuda/AjudaPagina';
import LegalPagina from './components/legal/LegalPagina';
import PagamentoPagina from './components/conta/PagamentoPagina';
import PerfilPagina from './components/conta/PerfilPagina';
import SuportePagina from './components/conta/SuportePagina';
import ModelosPagina from './components/modelos/ModelosPagina.jsx';
import ModeloPagina from './components/modelos/ModeloPagina.jsx';
import IaPagina from './components/ia/IaPagina.jsx';
import TrazerPagina from './components/trazer/TrazerPagina.jsx';
import Atendimento from './components/atendimento/Atendimento.jsx';
import BlackPagina from './components/campanhas/BlackPagina.jsx';
import AvisoCookies from './components/AvisoCookies';
import PaginaNaoEncontrada from './components/PaginaNaoEncontrada.jsx';
import {
  analisarCaminho, caminhoDoAntigo, caminhoInicio, consultaQueSegue, idioma, secaoDaAncora,
} from './i18n/idiomas.js';
import { idiomaPreferido } from './i18n/preferencia.js';
import { Alternativos, ProvedorDeRota } from './i18n/RotaDoIdioma.jsx';
import { dadosIniciais } from './dadosIniciais.js';
import { conferirIndice } from './ajuda/dados.js';
import { enderecoNaCentral, idiomaDoNaoEncontrado, mesmoCaminho, primeiroPasso } from './naoEncontrado.js';
import { useMontado } from './useNavegador.js';
// Fonte da escrita do idioma (japonês, árabe, hindi...), só no idioma que precisa: src/fontes/escritas.js.
import { usarEscritaDoIdioma } from 'virtual:fontes-das-escritas';

// Mantém o que vem depois do endereço (?utm_..., ?gclid=... dos anúncios) ao redirecionar.
function comConsulta(caminho, search) {
  if (!search) return caminho;
  const [antes, ancora] = caminho.split('#');
  return `${antes}${search}${ancora ? `#${ancora}` : ''}`;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Na hora: a rolagem suave do CSS faria a página nova passar voando até o topo.
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

// Endereço sem idioma (/, /ajuda/..., /termos-de-uso/ das lojas, /pagamento-ok/ da Stripe, /perfil dos e-mails):
// vai para o mesmo lugar no idioma da pessoa.
function destinoSemIdioma(lido, hash) {
  if (lido.tipo === 'raiz' || lido.tipo === 'desconhecido') {
    return caminhoInicio(idiomaPreferido(), secaoDaAncora(hash));
  }
  return caminhoDoAntigo(lido, lido.codigo ?? idiomaPreferido());
}

function Pagina({ codigo, lido }) {
  // key: a página inicial nasce de novo em cada idioma (as animações de título guardam o texto que dividiram)
  if (lido.pagina === 'inicio') return <Home key={codigo} />;
  if (lido.pagina === 'nao-encontrado') return <PaginaNaoEncontrada codigo={codigo} />;
  if (lido.pagina === 'legal') return <LegalPagina key={`${codigo}:${lido.documento}`} codigo={codigo} documento={lido.documento} />;
  if (lido.pagina === 'pagamento') return <PagamentoPagina codigo={codigo} compra={lido.compra} />;
  if (lido.pagina === 'perfil') return <PerfilPagina codigo={codigo} />;
  if (lido.pagina === 'suporte') return <SuportePagina codigo={codigo} />;
  if (lido.pagina === 'ia') return <IaPagina key={codigo} codigo={codigo} />;
  if (lido.pagina === 'trazer') return <TrazerPagina key={codigo} codigo={codigo} />;
  if (lido.pagina === 'modelos') return <ModelosPagina key={codigo} codigo={codigo} />;
  if (lido.pagina === 'modelo') return <ModeloPagina key={`${codigo}:${lido.slug}`} codigo={codigo} slug={lido.slug} />;
  return <AjudaPagina key={codigo} codigo={codigo} tipo={lido.pagina === 'ajuda' ? 'inicio' : lido.pagina} modulo={lido.modulo} slug={lido.slug} />;
}

// Páginas de campanha (CAMPANHAS em src/i18n/idiomas.js): sem a barra do topo, o rodapé e o atendimento do site. Uma
// página de um assunto só, que leva cada aparelho ao lugar certo (o link do botão dos fluxos do Instagram).
const PAGINAS_DE_CAMPANHA = { black: BlackPagina };

function Campanha({ codigo, nome }) {
  const { i18n } = useTranslation();
  const PaginaDaCampanha = PAGINAS_DE_CAMPANHA[nome];
  return (
    <ProvedorDeRota codigo={codigo}>
      <AvisoCookies />
      {i18n.language === codigo && <PaginaDaCampanha />}
    </ProvedorDeRota>
  );
}

// O idioma do endereço manda: troca os textos do site, o lang/dir da página e a fonte da escrita.
function useIdiomaDoEndereco(codigo) {
  const { i18n } = useTranslation();
  useEffect(() => {
    if (i18n.language !== codigo) i18n.changeLanguage(codigo);
    const dados = idioma(codigo);
    document.documentElement.lang = codigo;
    document.documentElement.dir = dados?.direcao ?? 'ltr';
    usarEscritaDoIdioma(codigo);
  }, [codigo, i18n]);
}

// Barra do topo, rodapé, atendimento e o hreflang/canonical em volta da página. A página "não encontrada" vai sem o
// canonical e o hreflang (Alternativos): ela não é uma página do site, é a resposta para um endereço que não existe.
function Moldura({ codigo, comAlternativos = true, chamadaNoRodape = true, children }) {
  const { i18n } = useTranslation();
  return (
    <ProvedorDeRota codigo={codigo}>
      <ScrollToTop />
      {comAlternativos && <Alternativos />}
      <AvisoCookies />
      <Navbar />
      {/* Só depois de os textos do idioma chegarem: a página não nasce com os textos do idioma anterior. */}
      {i18n.language === codigo && children}
      <Footer comChamada={chamadaNoRodape} />
      <Atendimento />
    </ProvedorDeRota>
  );
}

// A página "não encontrada" que o servidor entregou (404) neste endereço (src/naoEncontrado.js). O primeiro desenho é
// sempre ela, igual ao HTML do servidor. Depois de abrir, o site confere se o endereço leva a alguma página que o
// servidor ainda não conhece: outra grafia vai para o endereço certo; artigo ou assunto da Central publicado depois do
// último build (ou pedido pelo id ou pelo nome antigo) aparece, pela Central do idioma. Senão, fica a página.
function NaoEncontradoDoServidor({ codigo }) {
  const { pathname, search, hash } = useLocation();
  const montado = useMontado();
  const [achado, setAchado] = useState({ caminho: null, destino: null });
  // Só depois de abrir: o primeiro desenho é sempre a página que veio do servidor.
  const passo = montado ? primeiroPasso(pathname, idiomaPreferido()) : null;
  const idiomaDaCentral = passo?.central ?? null;

  useEffect(() => {
    if (!idiomaDaCentral) return undefined;
    let vivo = true;
    // Só o índice do idioma (o guardado no navegador, conferido pelo cabeçalho): o artigo, se aparecer, a página da
    // Central baixa como sempre. Sem internet ou sem nada publicado, fica a página "não encontrada".
    conferirIndice(idiomaDaCentral, null)
      .then((indice) => {
        const destino = enderecoNaCentral({ indice, lido: analisarCaminho(pathname) });
        if (vivo && destino) setAchado({ caminho: pathname, destino });
      })
      .catch(() => {});
    return () => { vivo = false; };
  }, [pathname, idiomaDaCentral]);

  const destino = passo?.ir ?? (achado.caminho === pathname ? achado.destino : null);
  const lido = analisarCaminho(pathname);
  if (destino && !mesmoCaminho(destino, pathname)) {
    return <Navigate to={`${comConsulta(destino, consultaQueSegue(lido, search))}${hash}`} replace />;
  }
  if (destino) {
    return (
      <Moldura codigo={lido.codigo}>
        <Pagina codigo={lido.codigo} lido={lido} />
      </Moldura>
    );
  }
  return (
    <Moldura codigo={codigo} comAlternativos={false}>
      <PaginaNaoEncontrada codigo={codigo} />
    </Moldura>
  );
}

function Site() {
  const { pathname, search, hash } = useLocation();
  const lido = analisarCaminho(pathname);
  const montado = useMontado();
  // Página "não encontrada" do servidor neste endereço: no primeiro desenho, no idioma em que ela veio (o do HTML);
  // depois, no idioma do endereço ou, sem idioma no endereço (/qualquer-coisa), no idioma da pessoa.
  const doServidor = idiomaDoNaoEncontrado(dadosIniciais(), pathname);
  let codigo = lido.tipo === 'pagina' ? lido.codigo : null;
  if (doServidor) codigo = montado ? (codigo ?? idiomaPreferido()) : doServidor;
  useIdiomaDoEndereco(codigo ?? idiomaPreferido());

  if (doServidor) return <NaoEncontradoDoServidor codigo={codigo} />;
  if (lido.tipo !== 'pagina') {
    return <Navigate to={comConsulta(destinoSemIdioma(lido, hash), consultaQueSegue(lido, search))} replace />;
  }
  if (lido.canonico) return <Navigate to={`${comConsulta(lido.canonico, search)}${hash}`} replace />;
  if (lido.pagina === 'campanha') return <Campanha codigo={codigo} nome={lido.campanha} />;

  return (
    // A chamada "Começar grátis" do rodapé não aparece para quem já é cliente (volta do pagamento e Perfil) nem na
    // página da IA, que o plano grátis não tem.
    <Moldura
      codigo={codigo}
      comAlternativos={lido.pagina !== 'nao-encontrado'}
      chamadaNoRodape={!['inicio', 'pagamento', 'perfil', 'ia'].includes(lido.pagina)}
    >
      <Pagina codigo={codigo} lido={lido} />
    </Moldura>
  );
}

// Prévia (VITE_PREVIA=sim): a página roda fora da raiz do domínio, então o endereço fica na memória
// e começa na página inicial em português. No site de verdade é sempre o BrowserRouter.
const PREVIA = import.meta.env.VITE_PREVIA === 'sim';
function Roteador({ children }) {
  if (PREVIA) return <MemoryRouter initialEntries={['/pt-br/']}>{children}</MemoryRouter>;
  return <BrowserRouter>{children}</BrowserRouter>;
}

// As rotas do site, sem o roteador: o navegador usa o BrowserRouter (App) e o build das páginas prontas usa o
// StaticRouter (src/ssr/entrada.jsx). As duas formas desenham exatamente o mesmo HTML.
export function RotasDoSite() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="*" element={<Site />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <Roteador>
      <RotasDoSite />
    </Roteador>
  );
}

export default App;
