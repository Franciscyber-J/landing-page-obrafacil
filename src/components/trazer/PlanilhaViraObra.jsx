// A planilha que vira obra: o celular pousa em cima da planilha e, onde a leitura passa, a planilha vira a tela do app. Cada
// linha tem a altura da linha da tela que ela vira (CENAS_DA_PLANILHA, src/trazer.js), então o nome não sai do lugar.
// O primeiro desenho (o do build) já é o fim: a planilha com os vistos e a tela inteira do app. O movimento só acontece com
// COM_MOVIMENTO, uma vez ao chegar à vista e de novo quando a pessoa troca a aba.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, FileSpreadsheet } from 'lucide-react';
import { CENAS_DA_PLANILHA } from '../../trazer.js';
import { COM_MOVIMENTO } from '../../movimento.js';
import { CelularQueTroca } from '../aparelho/Aparelho.jsx';
import styles from './Trazer.module.css';

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];
// Linhas vazias antes e depois: a planilha continua para fora da tela.
const ANTES = 2;
const DEPOIS = 3;

function Linhas({ cena, comVisto = true }) {
    const { t } = useTranslation();
    const linhas = [...Array(ANTES).fill(null), ...cena.linhas, ...Array(DEPOIS).fill(null)];
    return linhas.map((linha, i) => {
        const meio = cena.base + (i - ANTES) * cena.passo;
        const entra = linha?.tipo === 'entra';
        return (
            <div key={i} className={styles.linha} data-tipo={linha?.tipo} style={{ '--meio': meio }}>
                <span className={styles.numero}>
                    {i + 1}
                    {entra && comVisto && <Check className={styles.visto} size={18} strokeWidth={2.6} />}
                </span>
                {LETRAS.map((letra, c) => {
                    const v = linha?.celulas[c];
                    // Palavra é chave de tradução; número e data são iguais na planilha de qualquer idioma que use este exemplo.
                    return <span key={letra}>{v && (/^[a-z]/i.test(v) ? t(`trazer.planilha.celulas.${v}`) : v)}</span>;
                })}
            </div>
        );
    });
}

export default function PlanilhaViraObra({ codigo }) {
    const { t } = useTranslation();
    const palco = useRef(null);
    const [qual, setQual] = useState(0);
    // null: o fim, tudo parado. 'espera': a planilha ainda cobre a tela, fora da vista. 'vira': a leitura passa.
    const [fase, setFase] = useState(null);
    const cena = CENAS_DA_PLANILHA[qual];
    const c = (campo) => t(`trazer.planilha.${campo}`);

    useEffect(() => {
        if (!window.matchMedia?.(COM_MOVIMENTO).matches || typeof IntersectionObserver === 'undefined') return undefined;
        let passou = false;
        const olho = new IntersectionObserver((avisos) => {
            if (passou) return;
            // Numa rolagem rápida chegam vários de uma vez: vale o último.
            const e = avisos.at(-1);
            if (e.intersectionRatio >= 0.2) {
                passou = true;
                olho.disconnect();
                setFase('vira');
            } else if (!e.isIntersecting && e.boundingClientRect.top > 0) setFase('espera');
        }, { threshold: [0, 0.2] });
        olho.observe(palco.current);
        return () => olho.disconnect();
    }, []);

    const trocar = (n) => {
        setQual(n);
        setFase(window.matchMedia?.(COM_MOVIMENTO).matches ? 'vira' : null);
    };

    return (
        <figure className={styles.quadro}>
            <div ref={palco} className={styles.planilha} data-fase={fase ?? undefined} style={{ '--passo': cena.passo }}>
                <p className={styles.arquivo}><FileSpreadsheet size={20} strokeWidth={1.8} aria-hidden="true" />{c('arquivo')}</p>
                <div className={styles.letras} aria-hidden="true"><span />{LETRAS.map((l) => <span key={l}>{l}</span>)}</div>
                <div key={cena.id} className={styles.folha}>
                    <div aria-hidden="true"><Linhas cena={cena} /></div>
                    <div className={styles.aparelho}>
                        <CelularQueTroca codigo={codigo} telas={CENAS_DA_PLANILHA.map(({ id, tela }) => ({ tela, alt: c(`cenas.${id}.tela`) }))} ativa={qual} />
                    </div>
                    {fase && (
                        <div className={styles.leitura} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setFase(null); }}>
                            <Linhas cena={cena} comVisto={false} />
                        </div>
                    )}
                    {fase && <i className={styles.fio} aria-hidden="true" />}
                </div>
                <div className={styles.abas} role="group" aria-label={c('abas')}>
                    {CENAS_DA_PLANILHA.map(({ id }, n) => (
                        <button key={id} type="button" aria-pressed={n === qual} onClick={() => trocar(n)}>{c(`cenas.${id}.aba`)}</button>
                    ))}
                </div>
            </div>
            <figcaption className={styles.legenda}>{c('aviso')}</figcaption>
        </figure>
    );
}
