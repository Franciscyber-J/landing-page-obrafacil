// A planilha que vira obra: o celular pousa em cima da planilha e, onde a leitura passa, a planilha vira a tela do app. Cada
// linha tem a altura da linha da tela que ela vira (cenaDoIdioma, src/trazer.js); na passagem do fio, o nome sai da
// planilha e pousa no lugar dele no app. Quem conta o tempo é HistoriaDoArquivo.jsx; aqui, só transform e opacity.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { curvaPelosPontos } from '../../movimento.js';
import { comMovimento } from '../../useAVista.js';
import { CENAS_DA_PLANILHA, cenaDoIdioma, leituraDaCena, textoDaCelula } from '../../trazer.js';
import { CelularQueTroca } from '../aparelho/Aparelho.jsx';
import styles from './Trazer.module.css';

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
// Linhas vazias antes e depois: a planilha continua para fora da tela.
const ANTES = 2;
const DEPOIS = 3;

// Quanto a planilha leva para cobrir a tela do celular (a fase 'cobre' de HistoriaDoArquivo.jsx).
export const COBRIR = 340;

const meioDaLinha = (cena, n) => cena.base + n * cena.passo;

function Linhas({ cena, comVisto = true }) {
    const { t } = useTranslation();
    const linhas = [...Array(ANTES).fill(null), ...cena.linhas, ...Array(DEPOIS).fill(null)];
    return linhas.map((linha, i) => {
        const entra = linha?.tipo === 'entra';
        return (
            <div key={i} className={styles.linha} data-tipo={linha?.tipo} data-linha={comVisto && entra ? i - ANTES : undefined} style={{ '--meio': meioDaLinha(cena, i - ANTES) }}>
                <span className={styles.numero}>
                    <b>{i + 1}</b>
                    {entra && comVisto && <Check className={styles.visto} size={18} strokeWidth={2.6} />}
                </span>
                {LETRAS.map((letra, c) => {
                    const v = linha?.celulas[c];
                    return <span key={letra} data-cheia={v ? 'sim' : undefined}>{v && <span data-texto>{textoDaCelula(t, v)}</span>}</span>;
                })}
            </div>
        );
    });
}

// O nome de cada linha que sai da planilha e vai para o app.
function Viajantes({ cena }) {
    const { t } = useTranslation();
    return cena.linhas.map((l, n) => l?.tipo === 'entra' && (
        <span key={n} className={styles.viajante} data-viaja={n} style={{ '--meio': meioDaLinha(cena, n) }}>{textoDaCelula(t, l.celulas[0])}</span>
    ));
}

// Liga os movimentos da leitura. O vidro (a planilha vista dentro da tela do celular) desce por uma janela que corre para baixo com o
// desenho correndo para cima na mesma conta: a planilha fica parada e some de cima para baixo.
function ler(folha, cena, ritmo) {
    const { total, pontos, chegadas } = leituraDaCena(cena, ritmo);
    const achar = (nome) => folha.querySelector(`[data-parte='${nome}']`);
    // Uma curva só pelas linhas: devagar em cada uma, sem parar nem dar tranco.
    const curva = curvaPelosPontos(pontos);
    const passos = (de) => curva.map((p) => ({ offset: p.em / total, transform: `translateY(${de(p.y)})` }));
    const tudo = { duration: total, fill: 'both' };
    const lista = [
        achar('desce').animate(passos((y) => `${y * 100}%`), tudo),
        achar('sobe').animate(passos((y) => `${y * -100}%`), tudo),
        achar('fio').animate(passos((y) => `${y * 100}%`), tudo),
        achar('traco').animate([{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], tudo),
    ];
    const daDireita = getComputedStyle(folha).direction === 'rtl';
    const tela = achar('vidro').getBoundingClientRect();
    for (const { linha, em } of chegadas) {
        const dela = folha.querySelector(`[data-linha='${linha}']`);
        const visto = dela.querySelector('svg');
        const numero = dela.querySelector('b');
        const marca = { delay: em, fill: 'both', easing: 'cubic-bezier(.16, 1, .3, 1)' };
        lista.push(
            visto.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { ...marca, duration: 340 }),
            numero.animate([{ opacity: 1 }, { opacity: 0 }], { ...marca, duration: 160 }),
        );
        // Sai um pouco antes de o fio chegar e pousa junto com a linha que ele descobre no app.
        const nome = folha.querySelector(`[data-viaja='${linha}']`);
        const n = nome.getBoundingClientRect();
        const ate = daDireita ? tela.right - tela.width * 0.075 - n.right : tela.left + tela.width * 0.075 - n.left;
        const vai = 640 * ritmo;
        lista.push(nome.animate([
            { opacity: 0, transform: 'none' },
            { opacity: 1, transform: 'none', offset: 0.14, easing: 'cubic-bezier(.5, 0, .2, 1)' },
            { opacity: 1, transform: `translateX(${ate}px)`, offset: 0.78 },
            { opacity: 0, transform: `translateX(${ate}px)` },
        ], { delay: Math.max(0, em - vai * 0.74), duration: vai, fill: 'both' }));
    }
    return lista;
}

export default function PlanilhaViraObra({ ref, codigo, qual, fase, volta, ritmo, aoTrocar, aoVerDeNovo }) {
    const { t } = useTranslation();
    const folha = useRef(null);
    const cena = useMemo(() => cenaDoIdioma(codigo, qual), [codigo, qual]);
    const c = (campo) => t(`trazer.planilha.${campo}`);
    const coberta = fase === 'espera' || fase === 'escolhe' || fase === 'cobre' || fase === 'le';

    // A planilha cobre a tela aos poucos, e outra aba surge no lugar da de antes: nada troca de uma vez.
    const antes = useRef({ cena, coberta });
    useLayoutEffect(() => {
        const de = antes.current;
        antes.current = { cena, coberta };
        if (!comMovimento()) return;
        const surgir = (quem) => folha.current.querySelectorAll(quem).forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: COBRIR, easing: 'ease-in-out' }));
        if (coberta && !de.coberta) surgir('[data-parte="vidro"]');
        // Só o que está escrito: as linhas da folha não piscam.
        if (cena !== de.cena) surgir('[data-parte="celulas"] [data-texto]');
    }, [cena, coberta]);

    useLayoutEffect(() => {
        if (fase !== 'le') return undefined;
        const lista = ler(folha.current, cena, ritmo);
        return () => lista.forEach((a) => a.cancel());
    }, [fase, cena, volta, ritmo]);

    const { nome } = cena;
    return (
        <figure className={styles.quadro}>
            <div ref={ref} className={styles.planilha} data-fase={fase ?? undefined} style={{ '--passo': cena.passo, '--ritmo': ritmo }}>
                <div className={styles.arquivo}>
                    <p>
                        <FileSpreadsheet size={20} strokeWidth={1.8} aria-hidden="true" />{c('arquivo')}
                        <i key={volta} className={styles.escolhido} aria-hidden="true" />
                    </p>
                    <button type="button" className={styles.deNovo} onClick={aoVerDeNovo} aria-label={c('deNovo')} title={c('deNovo')}>
                        <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
                    </button>
                </div>
                <div className={styles.letras} aria-hidden="true"><span />{LETRAS.map((l) => <span key={l}>{l}</span>)}</div>
                <div ref={folha} className={styles.folha}>
                    <div data-parte="celulas" aria-hidden="true"><Linhas cena={cena} /></div>
                    <div className={styles.aparelho}>
                        <CelularQueTroca codigo={codigo} telas={CENAS_DA_PLANILHA.map(({ id, tela }) => ({ tela, alt: c(`cenas.${id}.tela`) }))} ativa={qual}>
                            {fase === 'criada' && <span className={styles.criada} style={{ left: `${nome.x}%`, top: `${nome.y}%`, width: `${nome.l}%`, height: `${nome.a}%` }} />}
                        </CelularQueTroca>
                    </div>
                    {coberta && (
                        <div className={styles.vidro} data-parte="vidro" aria-hidden="true">
                            <div data-parte="desce">
                                <div data-parte="sobe"><div className={styles.porBaixo}><Linhas cena={cena} comVisto={false} /></div></div>
                            </div>
                        </div>
                    )}
                    {fase === 'le' && (
                        <div aria-hidden="true">
                            <div className={styles.fio} data-parte="fio"><i data-parte="traco" /></div>
                            <Viajantes cena={cena} />
                        </div>
                    )}
                </div>
                <div className={styles.abas} role="group" aria-label={c('abas')}>
                    {CENAS_DA_PLANILHA.map(({ id }, n) => (
                        <button key={id} type="button" aria-pressed={n === qual} onClick={() => aoTrocar(n)}>{c(`cenas.${id}.aba`)}</button>
                    ))}
                </div>
            </div>
            <figcaption className={styles.legenda}>{c('aviso')}</figcaption>
        </figure>
    );
}
