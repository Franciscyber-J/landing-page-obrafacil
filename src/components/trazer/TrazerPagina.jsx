// Página de trazer a obra de um arquivo, para quem procura "importar planilha de obra" no Google: a planilha que vira obra, os
// arquivos que servem, para onde vai cada coisa, quantas obras por plano e as perguntas. De onde vem cada afirmação:
// docs/TRAZER.md.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { caminhoInicio, caminhoTrazer } from '../../i18n/idiomas.js';
import { useRotaEquivalente } from '../../i18n/RotaDoIdioma.jsx';
import { descricaoDaPagina, tituloDaPagina } from '../../seo/textos.js';
import { comDestaque } from '../../texto.jsx';
import { DESTINOS, FORMATOS, PERGUNTAS_DE_TRAZER, PLANOS_DE_TRAZER, medirTrazer } from '../../trazer.js';
import { useLinkComecar } from '../../useNavegador.js';
import useCabecaDaPagina from '../conta/useCabecaDaPagina.js';
import Passos from './Passos.jsx';
import PlanilhaViraObra from './PlanilhaViraObra.jsx';
import ia from '../ia/Ia.module.css';
import styles from './Trazer.module.css';

export default function TrazerPagina({ codigo }) {
    const { t } = useTranslation();
    const pagina = { tipo: 'trazer', codigo };
    useCabecaDaPagina({ titulo: tituloDaPagina(t, pagina), descricao: descricaoDaPagina(t, pagina) });
    useRotaEquivalente(caminhoTrazer, []);
    const comecar = medirTrazer(useLinkComecar(codigo), 'trazer_pagina');
    const p = (chave) => t(`trazer.pagina.${chave}`);

    return (
        <main>
            <section className={styles.abertura} aria-labelledby="trazer-titulo">
                <div className="container">
                    <div className={styles.chamada}>
                        <h1 id="trazer-titulo" className={styles.titulo}>{comDestaque(t('trazer.titulo'))}</h1>
                        <div className={styles.convite}>
                            <p>{p('texto')}</p>
                            <a {...comecar} className="acao">{t('hero.comecar')}</a>
                            <p className={styles.legenda}>{t('trazer.noGratis')}</p>
                        </div>
                    </div>
                    <PlanilhaViraObra codigo={codigo} />
                    <Passos />
                </div>
            </section>

            <section className="secao" aria-labelledby="trazer-formatos">
                <div className="container">
                    <div className="secao-cabeca">
                        <h2 id="trazer-formatos" className="secao-titulo">{p('formatos.titulo')}</h2>
                        <p className="secao-texto">{p('formatos.texto')}</p>
                    </div>
                    <dl className={styles.formatos}>
                        {FORMATOS.map(({ id, arquivo }) => (
                            <div key={id}>
                                <dt>{p(`formatos.itens.${id}.nome`)} <bdi>{arquivo}</bdi></dt>
                                <dd>{p(`formatos.itens.${id}.texto`)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="secao" aria-labelledby="trazer-destinos">
                <div className={`container ${styles.duas}`}>
                    <div className={styles.duasTexto}>
                        <h2 id="trazer-destinos" className="secao-titulo">{p('destinos.titulo')}</h2>
                        <p className={styles.apoio}>{p('destinos.texto')}</p>
                    </div>
                    <table className={styles.destinos}>
                        <thead><tr><th scope="col">{p('destinos.de')}</th><th scope="col">{p('destinos.para')}</th></tr></thead>
                        <tbody>
                            {DESTINOS.map((id) => (
                                <tr key={id}><td>{p(`destinos.itens.${id}.de`)}</td><th scope="row">{p(`destinos.itens.${id}.para`)}</th></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="secao" aria-labelledby="trazer-planos">
                <div className={`container ${styles.duas}`}>
                    <div className={styles.duasTexto}>
                        <h2 id="trazer-planos" className="secao-titulo">{p('planos.titulo')}</h2>
                        <p className={styles.apoio}>{p('planos.texto')}</p>
                        <Link to={caminhoInicio(codigo, 'precos')} className="acao-contorno">{t('hero.verPlanos')}</Link>
                    </div>
                    <div>
                        <dl className={styles.planos}>
                            {PLANOS_DE_TRAZER.map((id) => (
                                <div key={id}>
                                    <dt>{t(`pricing.${id}.nome`)}</dt>
                                    <dd>{p(`planos.itens.${id}.valor`)}{id === 'pro' && <small>{p('planos.itens.pro.nota')}</small>}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className={styles.legenda}>{p('planos.leitura')}</p>
                    </div>
                </div>
            </section>

            <section className="secao" aria-labelledby="trazer-faq">
                <div className={`container ${ia.perguntas}`}>
                    <h2 id="trazer-faq" className="secao-titulo">{p('faq.titulo')}</h2>
                    <div className={ia.lista}>
                        {PERGUNTAS_DE_TRAZER.map((id) => (
                            <details key={id}>
                                <summary>
                                    <span>{p(`faq.itens.${id}.p`)}</span>
                                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                        <path d="M3 10h14" />
                                        <path className={ia.mais} d="M10 3v14" />
                                    </svg>
                                </summary>
                                <p>{p(`faq.itens.${id}.r`)}</p>
                            </details>
                        ))}
                    </div>
                </div>
                <div className="container"><p className={styles.legenda}>{p('marcas')}</p></div>
            </section>
        </main>
    );
}
