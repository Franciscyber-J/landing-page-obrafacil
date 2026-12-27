// Página da IA conectada (modo de convencer): a conversa com o app respondendo, o que pedir ao longo do dia, como ligar,
// o controle, a voz, os planos e as perguntas. Só existe no idioma com rotas.ia. Tudo o que ela promete está conferido em
// docs/PAGINA_DA_IA.md.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { caminhoIa, caminhoInicio } from '../../i18n/idiomas.js';
import { useRotaEquivalente } from '../../i18n/RotaDoIdioma.jsx';
import { formatarNumero } from '../../i18n/formatos.js';
import { casasNaTela, precosDoIdioma } from '../../i18n/pricing.js';
import { caminhoDoArtigoDoSite } from '../../ajuda/artigosDoSite.js';
import { descricaoDaPagina, tituloDaPagina } from '../../seo/textos.js';
import { IAS, MOMENTOS, PASSOS, PERGUNTAS_DA_IA, PONTOS_DA_VOZ, PONTOS_DO_CONTROLE, PRIVACIDADE_DAS_IAS } from '../../ia.js';
import { Celular } from '../aparelho/Aparelho.jsx';
import useCabecaDaPagina from '../conta/useCabecaDaPagina.js';
import ConversaViva from './ConversaViva.jsx';
import styles from './Ia.module.css';

function Artigo({ codigo, id, children }) {
    return <Link to={caminhoDoArtigoDoSite(codigo, id)} className="elo">{children}</Link>;
}

function Pontos({ base, ids }) {
    const { t } = useTranslation();
    return (
        <dl className={styles.pontos}>
            {ids.map((id) => (
                <div key={id}>
                    <dt>{t(`${base}.${id}.titulo`)}</dt>
                    <dd>{t(`${base}.${id}.texto`)}</dd>
                </div>
            ))}
        </dl>
    );
}

function Abertura({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className={styles.abertura} aria-labelledby="ia-titulo">
            <div className="container">
                <ConversaViva codigo={codigo}>
                    <div className={styles.chamada}>
                        <h1 id="ia-titulo">{t('ia.titulo').split('\n').map((frase) => <span key={frase}>{frase} </span>)}</h1>
                        <p className={styles.apoio}>{t('ia.texto')}</p>
                        <div className={styles.convite}>
                            <a href="#ligar" className="acao">{t('ia.verComo')}</a>
                            <p className={styles.legenda}>{t('ia.soPagos')}</p>
                        </div>
                    </div>
                </ConversaViva>
                <p className={`${styles.legenda} ${styles.aviso}`}>{t('ia.demo.aviso')}</p>
            </div>
        </section>
    );
}

function Dia({ codigo }) {
    const { t } = useTranslation();
    const m = (id, campo) => t(`ia.dia.momentos.${id}.${campo}`);
    return (
        <section className="secao" aria-labelledby="ia-dia">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="ia-dia" className="secao-titulo">{t('ia.dia.titulo')}</h2>
                    <p className="secao-texto">{t('ia.dia.texto')}</p>
                </div>
                <ol className={styles.dia}>
                    {MOMENTOS.map((id) => (
                        <li key={id}>
                            <h3><span>{m(id, 'hora')}</span> {m(id, 'quando')}</h3>
                            <div>
                                <p className={styles.frase}><q>{m(id, 'pedido')}</q></p>
                                <p className={styles.apoio}>{m(id, 'volta')}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <dl className={styles.grupos}>
                    {['ligadas', 'desligadas'].map((g) => (
                        <div key={g}>
                            <dt>{t(`ia.dia.${g}`)}</dt>
                            <dd>{t(`ia.dia.${g}Texto`)}</dd>
                        </div>
                    ))}
                </dl>
                <Artigo codigo={codigo} id="ia-o-que-pode-fazer">{t('ia.dia.artigo')}</Artigo>
            </div>
        </section>
    );
}

function Ligar({ codigo }) {
    const { t } = useTranslation();
    return (
        <section id="ligar" className="secao" aria-labelledby="ia-ligar">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="ia-ligar" className="secao-titulo">{t('ia.ligar.titulo')}</h2>
                    <p className="secao-texto">{t('ia.ligar.texto')}</p>
                </div>
                <ol className={styles.passos} tabIndex={0} aria-labelledby="ia-ligar">
                    {PASSOS.map(({ id, tela }, n) => (
                        <li key={id}>
                            <h3><span>{n + 1}</span>{t(`ia.ligar.passos.${id}.titulo`)}</h3>
                            <p className={styles.apoio}>{t(`ia.ligar.passos.${id}.texto`)}</p>
                            <Celular codigo={codigo} tela={tela} alt={t(`ia.ligar.passos.${id}.tela`)} />
                        </li>
                    ))}
                </ol>
                <h3 className={styles.subtitulo}>{t('ia.ligar.qualTitulo')}</h3>
                <dl className={styles.ias}>
                    {IAS.map(({ id, artigo }) => (
                        <div key={id}>
                            <dt>{t(`ia.ligar.ias.${id}.nome`)}</dt>
                            <dd>{t(`ia.ligar.ias.${id}.texto`)}</dd>
                            <dd><Artigo codigo={codigo} id={artigo}>{t(`ia.ligar.ias.${id}.artigo`)}</Artigo></dd>
                        </div>
                    ))}
                </dl>
                <p className={styles.legenda}>{t('ia.ligar.marcas')}</p>
            </div>
        </section>
    );
}

// Uma ação sem volta, como no app: a IA mostra o que vai acontecer e espera. A pessoa experimenta as duas respostas.
function EsperaOSim() {
    const { t } = useTranslation();
    const [escolha, setEscolha] = useState(null);
    const c = (chave) => t(`ia.controle.teste.${chave}`);
    return (
        <div className={styles.teste}>
            <h3>{c('titulo')}</h3>
            <p className={styles.pedido}><span className="somente-leitor">{t('ia.demo.voce')}: </span>{c('pedido')}</p>
            <div className={styles.dita}>
                <p className={styles.quem}>{t('ia.demo.ia')}</p>
                <p>{c('previa')}</p>
            </div>
            <div className={styles.decisao}>
                {escolha ? (
                    <button type="button" className="acao-contorno" onClick={() => setEscolha(null)}>{c('deNovo')}</button>
                ) : (
                    <>
                        <button type="button" className="acao-contorno" onClick={() => setEscolha('ficou')}>{c('nao')}</button>
                        <button type="button" className="acao-contorno" onClick={() => setEscolha('apagou')}>{c('sim')}</button>
                    </>
                )}
                <p role="status" className={styles.resultado}>
                    {escolha && <><Check size={18} strokeWidth={2.4} aria-hidden="true" />{c(escolha)}</>}
                </p>
            </div>
            <p className={styles.legenda}>{c('aviso')}</p>
        </div>
    );
}

function Controle({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className="secao" aria-labelledby="ia-controle">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="ia-controle" className="secao-titulo">{t('ia.controle.titulo')}</h2>
                    <p className="secao-texto">{t('ia.controle.texto')}</p>
                </div>
                <div className={styles.controle}>
                    <EsperaOSim />
                    <div className={styles.telaAoLado}><Celular codigo={codigo} tela="ia_chaves" alt={t('ia.controle.tela')} /></div>
                </div>
                <Pontos base="ia.controle.pontos" ids={PONTOS_DO_CONTROLE} />
                <Artigo codigo={codigo} id="ia-seguranca-e-chaves">{t('ia.controle.artigo')}</Artigo>
            </div>
        </section>
    );
}

function Voz({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className="secao" aria-labelledby="ia-voz">
            <div className={`container ${styles.voz}`}>
                <div className={styles.telaAoLado}><Celular codigo={codigo} tela="ia_chat" alt={t('ia.voz.tela')} /></div>
                <div className={styles.vozTexto}>
                    <h2 id="ia-voz" className="secao-titulo">{t('ia.voz.titulo')}</h2>
                    <p className={styles.apoio}>{t('ia.voz.texto')}</p>
                    <Pontos base="ia.voz.pontos" ids={PONTOS_DA_VOZ} />
                    <Artigo codigo={codigo} id="ia-chat-no-app">{t('ia.voz.artigo')}</Artigo>
                </div>
            </div>
        </section>
    );
}

function Planos({ codigo }) {
    const { t } = useTranslation();
    const { moeda, obraUnicaMensal, mensal } = precosDoIdioma(codigo);
    const casas = casasNaTela(moeda);
    const preco = (valor) => formatarNumero(codigo, Number(valor), {
        style: 'currency', currency: moeda, minimumFractionDigits: casas, maximumFractionDigits: casas,
    });
    const planos = [['obraUnica', obraUnicaMensal, 'ia.planos.unica'], ['pro', mensal, 'ia.planos.pro']];
    return (
        <section className="secao" aria-labelledby="ia-planos">
            <div className={`container ${styles.planos}`}>
                <div className={styles.planosTexto}>
                    <h2 id="ia-planos" className="secao-titulo">{t('ia.planos.titulo')}</h2>
                    <p className={styles.apoio}>{t('ia.planos.texto')}</p>
                    <Link to={caminhoInicio(codigo, 'precos')} className="acao">{t('hero.verPlanos')}</Link>
                </div>
                <dl className={styles.precos}>
                    {planos.map(([id, valor, texto]) => (
                        <div key={id}>
                            <dt>{t(`pricing.${id}.nome`)}<small>{t(texto)}</small></dt>
                            <dd><bdi>{preco(valor)}</bdi><small>{t('pricing.perMonth')}</small></dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

function Perguntas() {
    const { t } = useTranslation();
    return (
        <section className="secao" aria-labelledby="ia-faq">
            <div className={`container ${styles.perguntas}`}>
                <h2 id="ia-faq" className="secao-titulo">{t('ia.faq.titulo')}</h2>
                <div className={styles.lista}>
                    {PERGUNTAS_DA_IA.map((id) => (
                        <details key={id}>
                            <summary>
                                <span>{t(`ia.faq.itens.${id}.p`)}</span>
                                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M3 10h14" />
                                    <path className={styles.mais} d="M10 3v14" />
                                </svg>
                            </summary>
                            <p>{t(`ia.faq.itens.${id}.r`)}</p>
                            {id === 'treino' && (
                                <p className={styles.fontes}>
                                    {PRIVACIDADE_DAS_IAS.map((f) => (
                                        <a key={f.id} href={f.endereco} className="elo" target="_blank" rel="noopener noreferrer">{t(`ia.faq.${f.id}`)}</a>
                                    ))}
                                </p>
                            )}
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function IaPagina({ codigo }) {
    const { t } = useTranslation();
    const pagina = { tipo: 'ia', codigo };
    useCabecaDaPagina({ titulo: tituloDaPagina(t, pagina), descricao: descricaoDaPagina(t, pagina) });
    useRotaEquivalente(caminhoIa, []);
    return (
        <main>
            <Abertura codigo={codigo} />
            <Dia codigo={codigo} />
            <Ligar codigo={codigo} />
            <Controle codigo={codigo} />
            <Voz codigo={codigo} />
            <Planos codigo={codigo} />
            <Perguntas />
        </main>
    );
}
