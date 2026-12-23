// Quadro de preços: o grátis (30 dias para conhecer), o Obra Única e o PRO. Abre no mensal (decisão do Francis,
// 23/12/2026), com "Mais escolhido" no PRO mensal: 19 das 21 assinaturas PRO ativas eram mensais nessa data (RevenueCat).
// No anual, a economia sai dos preços reais de src/i18n/pricing.js, sem preço "de" inventado, e "Melhor preço" é só texto.
// No celular os cartões passam de lado (rolagem do navegador, com encaixe), com setas e pontos, e o PRO já à vista.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPricing } from '../../i18n/pricing.js';
import { partesDoNumero } from '../../i18n/formatos.js';
import { idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { assinarAnual, assinarMensal, assinarObraUnicaAnual, assinarObraUnicaMensal } from '../../links.js';
import { MaqueteViva } from '../maquete/Maquete.jsx';
import { COM_MOVIMENTO } from '../../movimento.js';
import styles from './Inicio.module.css';
import { useLinkComecar } from '../../useNavegador.js';

// Lista de textos da tradução (returnObjects); qualquer outra coisa vira lista vazia.
function lista(valor) {
    return Array.isArray(valor) ? valor : [];
}

// O símbolo vem antes ou depois do número conforme o idioma (R$ 99,90 / 17,99 €).
function simboloDepois(codigo, moeda) {
    try {
        const partes = partesDoNumero(codigo, 1, { style: 'currency', currency: moeda.toUpperCase() });
        return partes.findIndex((p) => p.type === 'currency') > partes.findIndex((p) => p.type === 'integer');
    } catch {
        return false;
    }
}

function Preco({ p, valor, periodo, depois }) {
    const moeda = <small>{p.symbol}</small>;
    return (
        <p className={styles.preco} aria-live="polite">
            {!depois && moeda}
            <span>{valor}</span>
            {depois && moeda}
            {periodo && <small className={styles.periodoDoPreco}>{periodo}</small>}
        </p>
    );
}

// Os cartões lado a lado no celular: a distância de um cartão ao meio da faixa, e ir até ele.
function distanciaDoMeio(faixa, cartao) {
    const a = cartao.getBoundingClientRect();
    const b = faixa.getBoundingClientRect();
    return a.left + a.width / 2 - b.left - b.width / 2;
}

function irPara(faixa, indice, naHora = false) {
    const cartao = faixa?.children[indice];
    if (!cartao) return;
    const suave = !naHora && window.matchMedia?.(COM_MOVIMENTO).matches;
    faixa.scrollTo({ left: faixa.scrollLeft + distanciaDoMeio(faixa, cartao), behavior: suave ? 'smooth' : 'instant' });
}

// O cartão que está no meio (null no computador, onde os três cabem).
function useCartaoDoMeio(faixa) {
    const [atual, setAtual] = useState(null);
    useEffect(() => {
        const f = faixa.current;
        let largura = 0;
        let quadro = 0;
        const passa = () => f.scrollWidth > f.clientWidth + 4;
        const marcar = () => {
            quadro = 0;
            if (!passa()) return;
            const longe = [...f.children].map((c) => Math.abs(distanciaDoMeio(f, c)));
            setAtual(longe.indexOf(Math.min(...longe)));
        };
        // Só quando a largura muda (abrir, girar o aparelho): a barra do navegador, que muda a altura, não mexe na faixa.
        const comecar = () => {
            if (f.clientWidth === largura) return;
            largura = f.clientWidth;
            if (passa()) irPara(f, f.children.length - 1, true);
            aoRolar();
        };
        const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(marcar); };
        comecar();
        f.addEventListener('scroll', aoRolar, { passive: true });
        window.addEventListener('resize', comecar);
        return () => {
            cancelAnimationFrame(quadro);
            f.removeEventListener('scroll', aoRolar);
            window.removeEventListener('resize', comecar);
        };
    }, [faixa]);
    return atual;
}

export default function Precos() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const comecar = useLinkComecar(codigo);
    const [anual, setAnual] = useState(false);
    const faixa = useRef(null);
    const atual = useCartaoDoMeio(faixa);
    const ir = (indice) => irPara(faixa.current, indice);
    const p = getPricing(codigo);
    const depois = simboloDepois(codigo, p.currency);
    const periodo = anual ? t('pricing.periodAnnual') : t('pricing.perMonth');

    const planos = [
        {
            id: 'gratis', maquete: 'pequeno', nome: t('pricing.gratis.nome'), valor: '0', conta: <b>{t('pricing.gratisPreco')}</b>,
            botao: <a {...comecar} className="acao-contorno">{t('pricing.gratis.cta')}</a>,
        },
        {
            id: 'obraUnica', maquete: 'plano', precos: p.obraUnica,
            botao: (
                <a
                    href={anual ? assinarObraUnicaAnual(codigo) : assinarObraUnicaMensal(codigo)}
                    className="acao-contorno"
                    data-conversao={anual ? 'assinar_obra_unica_anual' : 'assinar_obra_unica_mensal'}
                >
                    {anual ? t('pricing.obraUnica.ctaAnual') : t('pricing.obraUnica.ctaMensal')}
                </a>
            ),
        },
        {
            id: 'pro', maquete: 'varios', precos: p,
            selo: anual
                ? <span className={`${styles.selo} ${styles.seloSimples}`}>{t('pricing.selo')}</span>
                : <span className={styles.selo}>{t('pricing.maisEscolhido')}</span>,
            botao: (
                <a
                    href={anual ? assinarAnual(codigo) : assinarMensal(codigo)}
                    className="acao"
                    data-conversao={anual ? 'assinar_anual' : 'assinar_mensal'}
                >
                    {anual ? t('pricing.pro.ctaAnual') : t('pricing.pro.ctaMensal')}
                </a>
            ),
        },
    ].map((plano) => {
        const { id, precos } = plano;
        const itens = lista(t(`pricing.${id}.itens`, { returnObjects: true }));
        const doAnual = precos && anual ? lista(t(`pricing.${id}.itensAnual`, { returnObjects: true })) : [];
        return {
            ...plano,
            nome: plano.nome ?? t(`pricing.${id}.${anual ? 'nomeAnual' : 'nomeMensal'}`),
            valor: plano.valor ?? (anual ? precos.annual : precos.monthly),
            conta: plano.conta ?? (anual
                ? <><b>{t('pricing.pro.equivale', { simbolo: p.symbol, valor: precos.monthlyEquiv })}</b>{t('pricing.pro.comparacao', { simbolo: p.symbol, valor: precos.fromAnnual })}</>
                : t('pricing.renovacao')),
            principais: itens.slice(0, 3),
            resto: [...itens.slice(3), ...doAnual].filter((item, i, todos) => todos.indexOf(item) === i),
        };
    });

    return (
        <section id={idDaSecao(codigo, 'precos')} className="secao" aria-labelledby="precos-titulo">
            <div className="container">
                <div className={`secao-cabeca ${styles.cabecaDosPrecos}`}>
                    <h2 id="precos-titulo" className="secao-titulo">{t('pricing.title')}</h2>
                    <div className={styles.seletor} role="group" aria-label={t('pricing.periodoRotulo')} data-marcado={anual ? 'segundo' : 'primeiro'}>
                        <button type="button" aria-pressed={!anual} onClick={() => setAnual(false)}>{t('pricing.toggleMonthly')}</button>
                        <button type="button" aria-pressed={anual} onClick={() => setAnual(true)}>
                            {t('pricing.toggleAnnual')}
                            <small>{t('pricing.economia', { simbolo: p.symbol, valor: p.annualSavings })}</small>
                        </button>
                    </div>
                </div>

                <div ref={faixa} className={styles.planos}>
                    {planos.map((plano) => (
                        <article key={plano.id} className={`${styles.plano} ${plano.id === 'pro' ? styles.pro : ''}`} aria-labelledby={`plano-${plano.id}`}>
                            <MaqueteViva nome={plano.maquete} className={styles.maqueteDoPlano} />
                            <h3 id={`plano-${plano.id}`}>{plano.nome}{plano.selo}</h3>
                            <p className={styles.descricao}>{t(`pricing.${plano.id}.desc`)}</p>
                            <Preco p={p} valor={plano.valor} periodo={plano.precos && periodo} depois={depois} />
                            <div className={styles.conta}>{plano.conta}</div>
                            <div className={styles.assinar}>{plano.botao}</div>
                            {plano.principais.map((item) => <p key={item} className={styles.ponto}>{item}</p>)}
                            <ul>{plano.resto.map((item) => <li key={item}>{item}</li>)}</ul>
                        </article>
                    ))}
                </div>
                <div className={styles.passar}>
                    <button type="button" className={styles.redondo} disabled={!atual} onClick={() => ir(atual - 1)} aria-label={t('pricing.planoAnterior')}>
                        <ChevronLeft size={22} strokeWidth={1.9} aria-hidden="true" />
                    </button>
                    <div className={styles.bolinhas}>
                        {planos.map((plano, i) => (
                            <button key={plano.id} type="button" aria-label={plano.nome} aria-current={i === atual} onClick={() => ir(i)} />
                        ))}
                    </div>
                    <button type="button" className={styles.redondo} disabled={atual === planos.length - 1} onClick={() => ir((atual ?? 0) + 1)} aria-label={t('pricing.proximoPlano')}>
                        <ChevronRight size={22} strokeWidth={1.9} aria-hidden="true" />
                    </button>
                </div>

                <div className={styles.notas}>
                    <p>{t('pricing.renovacao')}</p>
                    <p>{t('pricing.lojas')}</p>
                    <p>{t('pricing.addons')}</p>
                </div>
            </div>
        </section>
    );
}
