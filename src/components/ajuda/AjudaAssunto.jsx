import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AjudaBusca from './AjudaBusca.jsx';
import ComecePorAqui from './ComecePorAqui.jsx';
import IconeDaAjuda, { IconeEmRelevo } from './IconeDaAjuda.jsx';
import LinhaDoArtigo from './LinhaDoArtigo.jsx';
import { iconeDoAssunto, temIconesProprios } from '../../ajuda/assunto.js';
import { BandaSuporte, NaoEncontrado, Trilha } from './Estados.jsx';
import useTituloDaPagina from './useTituloDaPagina.js';
import { descricaoDaPagina, tituloDaPagina } from '../../seo/textos.js';
import styles from './Ajuda.module.css';

// A página de um assunto (2.1.0; opção 1B do Francis, 27/12/2026): o artigo "Comece por aqui" com a tela dele e os outros em grupos,
// cada um com o próprio ícone. A conta está em src/ajuda/assunto.js.
// atual: módulo achado pelo endereço (ou null); pedido: o pedaço do endereço como veio; artigos: os do assunto; arrumacao: a de
// arrumarAssunto; artigo: o do destaque (AjudaPagina).
export default function AjudaAssunto({ idioma, indice, preparado, rotas, atual, pedido, artigos, arrumacao, artigo }) {
    const { t } = useTranslation();
    useTituloDaPagina(
        atual ? tituloDaPagina(t, { tipo: 'assunto' }, { modulo: atual }) : null,
        atual ? descricaoDaPagina(t, { tipo: 'assunto' }, { modulo: atual }) : null,
    );
    if (!atual) return <NaoEncontrado para={rotas.inicio} titulo={t('ajuda.assuntoNaoEncontrado')} />;
    // Endereço com o id ou com o nome em outro idioma: troca pelo endereço certo deste idioma.
    const certo = rotas.assunto(atual);
    if (certo.split('/').pop() !== pedido) return <Navigate to={certo} replace />;
    const modulo = atual.id;

    const outros = indice.modulos.filter((m) => m.id !== modulo);
    const { destaque, passo, grupos } = arrumacao;
    // Conteúdo publicado antes de cada artigo ter o seu ícone: todos teriam o do assunto, que já está no alto.
    const semIcones = !temIconesProprios(atual);

    return (
        <div className={styles.container}>
            <div className={styles.topoPagina}>
                <Trilha itens={[{ texto: t('ajuda.titulo'), para: rotas.inicio }, { texto: atual.nome }]} />
                <AjudaBusca rotas={rotas} indice={indice} preparado={preparado} compacto />
            </div>

            <header className={styles.cabecalhoAssunto}>
                <IconeEmRelevo nome={iconeDoAssunto(atual)} tamanho={64} />
                <div>
                    <h1 className={styles.tituloPagina}>{atual.nome}</h1>
                    {atual.descricao && <p className={styles.resumoPagina}>{atual.descricao}</p>}
                    <p className={styles.contagem}>{t('ajuda.artigos', { count: artigos.length })}</p>
                </div>
            </header>

            <div className={styles.assuntoCorpo} data-destaque={destaque ? 'sim' : 'nao'} data-titulos={grupos[0]?.nome ? 'sim' : 'nao'}>
                {destaque && (
                    <div className={styles.assuntoDestaque}>
                        <ComecePorAqui
                            key={destaque.id}
                            entrada={destaque}
                            modulo={atual}
                            passos={artigo.doc?.conteudo?.[idioma]?.passos ?? null}
                            falhou={artigo.tipo === 'erro' || artigo.tipo === 'sumiu'}
                            passo={passo}
                            para={rotas.artigo(destaque.slug)}
                        />
                    </div>
                )}
                <div className={styles.grupos}>
                    {grupos.map((g, i) => (
                        <section key={g.nome ?? 'direta'} aria-labelledby={g.nome ? `ajuda-grupo-${i}` : undefined}>
                            {g.nome && <h2 id={`ajuda-grupo-${i}`} className={styles.grupoTitulo}>{g.nome}</h2>}
                            <ul className={styles.listaArtigos}>
                                {g.itens.map((a) => (
                                    <li key={a.id}>
                                        <LinhaDoArtigo para={rotas.artigo(a.slug)} titulo={a.titulo} modulo={atual} id={a.id} semIcone={semIcones} />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>

            {outros.length > 0 && (
                <section className={styles.secao} aria-labelledby="ajuda-outros">
                    <h2 id="ajuda-outros" className={styles.secaoTituloMenor}>{t('ajuda.outrosAssuntos')}</h2>
                    <div className={styles.chipsAssuntos}>
                        {outros.map((m) => (
                            <Link key={m.id} to={rotas.assunto(m)} className={styles.chipAssunto}>
                                <IconeDaAjuda nome={iconeDoAssunto(m)} size={18} />{m.nome}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <BandaSuporte />
        </div>
    );
}
