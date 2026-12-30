// Página da IA conectada (modo de convencer): a conversa com o app respondendo, o que pedir ao longo do dia, como ligar,
// o controle, a voz, os planos e as perguntas. Só existe no idioma com rotas.ia. Tudo o que ela promete está conferido em
// docs/PAGINA_DA_IA.md.
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Camera, Check, KeyRound, Minus, Plus, Wifi } from 'lucide-react';
import { caminhoIa, caminhoInicio } from '../../i18n/idiomas.js';
import { useRotaEquivalente } from '../../i18n/RotaDoIdioma.jsx';
import { formatarNumero } from '../../i18n/formatos.js';
import { casasNaTela, precosDoIdioma } from '../../i18n/pricing.js';
import { caminhoDoArtigoDoSite } from '../../ajuda/artigosDoSite.js';
import { descricaoDaPagina, tituloDaPagina } from '../../seo/textos.js';
import { CHAVES, IAS, PASSOS, PERGUNTAS_DA_IA, PONTOS_DA_VOZ, PRIVACIDADE_DAS_IAS, PROVAS } from '../../ia.js';
import { Celular, CelularQueTroca } from '../aparelho/Aparelho.jsx';
import useAVista from '../../useAVista.js';
import useCabecaDaPagina from '../conta/useCabecaDaPagina.js';
import ConversaViva from './ConversaViva.jsx';
import DiaDeObra from './DiaDeObra.jsx';
import styles from './Ia.module.css';

function Artigo({ codigo, id, children }) {
    return <Link to={caminhoDoArtigoDoSite(codigo, id)} className="elo">{children}</Link>;
}

function Abertura({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className={styles.abertura} aria-labelledby="ia-titulo">
            <div className="container">
                <ConversaViva
                    codigo={codigo}
                    convite={(
                        <div className={styles.convite}>
                            <a href="#ligar" className="acao">{t('ia.verComo')}</a>
                            <p className={styles.legenda}>{t('ia.soPagos')}</p>
                        </div>
                    )}
                >
                    <div className={styles.chamada}>
                        <h1 id="ia-titulo">{t('ia.titulo').split('\n').map((frase) => <span key={frase}>{frase} </span>)}</h1>
                        <p className={styles.apoio}>{t('ia.texto')}</p>
                    </div>
                </ConversaViva>
                <p className={`${styles.legenda} ${styles.aviso}`}>{t('ia.demo.aviso')}</p>
            </div>
        </section>
    );
}

// As chaves que já vêm ligadas: ligam uma vez, na ordem, quando aparecem. O primeiro desenho já é com elas ligadas.
function Ligadas() {
    const { t } = useTranslation();
    const lista = useRef(null);
    const [fase, setFase] = useState(null);
    useAVista(lista, useCallback((v, { abaixo }) => setFase((f) => {
        if (v === 'bem' && f === 'espera') return 'liga';
        return v === 'fora' && abaixo && f === null ? 'espera' : f;
    }), []));
    return (
        <ul ref={lista} data-ligadas data-fase={fase ?? undefined}>
            {CHAVES.ligadas.map((id, n) => <li key={id} style={{ '--n': n }}>{t(`ia.dia.chaves.nomes.${id}`)}</li>)}
        </ul>
    );
}

function Dia({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className="secao" aria-labelledby="ia-dia">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="ia-dia" className="secao-titulo">{t('ia.dia.titulo')}</h2>
                    <p className="secao-texto">{t('ia.dia.texto')}</p>
                </div>
                <DiaDeObra />
                <h3 className={styles.subtitulo}>{t('ia.dia.chaves.titulo')}</h3>
                <div className={styles.chaves}>
                    {['ligadas', 'desligadas'].map((g) => (
                        <div key={g}>
                            <h4>{t(`ia.dia.chaves.${g}`)}</h4>
                            {g === 'ligadas' ? <Ligadas /> : <ul>{CHAVES[g].map((id) => <li key={id}>{t(`ia.dia.chaves.nomes.${id}`)}</li>)}</ul>}
                        </div>
                    ))}
                </div>
                <Artigo codigo={codigo} id="ia-o-que-pode-fazer">{t('ia.dia.artigo')}</Artigo>
            </div>
        </section>
    );
}

// A IA da pessoa: uma por vez, como as abas do próprio app. As quatro estão no HTML; o atributo hidden mostra uma.
function QualIa({ codigo }) {
    const { t } = useTranslation();
    const [qual, setQual] = useState(IAS[0].id);
    return (
        <div className={styles.qual}>
            <h3 className={styles.subtitulo}>{t('ia.ligar.qualTitulo')}</h3>
            <div>
                <div className={styles.abas} role="group" aria-label={t('ia.ligar.qualTitulo')}>
                    {IAS.map(({ id }) => (
                        <button key={id} type="button" aria-pressed={id === qual} onClick={() => setQual(id)}>{t(`ia.ligar.ias.${id}.nome`)}</button>
                    ))}
                </div>
                {IAS.map(({ id, artigo }) => (
                    <div key={id} hidden={id !== qual} className={styles.daIa}>
                        <p>{t(`ia.ligar.ias.${id}.texto`)}</p>
                        <Artigo codigo={codigo} id={artigo}>{t(`ia.ligar.ias.${id}.artigo`)}</Artigo>
                    </div>
                ))}
            </div>
        </div>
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
                <QualIa codigo={codigo} />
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
            <div className={styles.testeTexto}>
                <h3 className={styles.subtitulo}>{c('titulo')}</h3>
                <p className={styles.legenda}>{c('aviso')}</p>
            </div>
            <div className={styles.testeConversa}>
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
                        {escolha && <span><Check size={18} strokeWidth={2.4} aria-hidden="true" />{c(escolha)}</span>}
                    </p>
                </div>
            </div>
        </div>
    );
}

// Cada afirmação abre com a tela do app que a prova ao lado (embaixo, no celular).
function Provas({ codigo }) {
    const { t } = useTranslation();
    const [aberta, setAberta] = useState(0);
    return (
        <div className={styles.provas}>
            <div className={styles.afirmacoes}>
                {PROVAS.map(({ id }, n) => (
                    <div key={id} data-aberta={n === aberta || undefined}>
                        <h3><button type="button" aria-expanded={n === aberta} aria-controls={`prova-${id}`} onClick={() => setAberta(n)}>
                            <span>{t(`ia.controle.provas.${id}.titulo`)}</span>
                            {n === aberta ? <Minus size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
                        </button></h3>
                        <p id={`prova-${id}`} hidden={n !== aberta} className={styles.apoio}>{t(`ia.controle.provas.${id}.texto`)}</p>
                    </div>
                ))}
            </div>
            <div className={styles.telaAoLado}>
                <CelularQueTroca codigo={codigo} telas={PROVAS.map(({ id, tela }) => ({ tela, alt: t(`ia.controle.provas.${id}.tela`) }))} ativa={aberta} />
            </div>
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
                <Provas codigo={codigo} />
                <Artigo codigo={codigo} id="ia-seguranca-e-chaves">{t('ia.controle.artigo')}</Artigo>
                <EsperaOSim />
            </div>
        </section>
    );
}

const ICONES_DA_VOZ = { fotos: Camera, chave: KeyRound, internet: Wifi };

function Voz({ codigo }) {
    const { t } = useTranslation();
    return (
        <section className="secao" aria-labelledby="ia-voz">
            <div className={`container ${styles.voz}`}>
                <div className={styles.telaAoLado}><Celular codigo={codigo} tela="ia_chat" alt={t('ia.voz.tela')} /></div>
                <div className={styles.vozTexto}>
                    <h2 id="ia-voz" className="secao-titulo">{t('ia.voz.titulo')}</h2>
                    <p className={styles.apoio}>{t('ia.voz.texto')}</p>
                    <ul className={styles.notas}>
                        {PONTOS_DA_VOZ.map((id) => {
                            const Icone = ICONES_DA_VOZ[id];
                            return <li key={id}><Icone size={22} strokeWidth={1.8} aria-hidden="true" /><span>{t(`ia.voz.pontos.${id}`)}</span></li>;
                        })}
                    </ul>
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
