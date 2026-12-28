// A abertura da página da IA: o título (children), a conversa e o convite de um lado e o app do outro (no celular, o
// convite vem depois do app). O pedido é escrito, a resposta chega, a tela do
// celular troca e um fio laranja liga a resposta ao lugar do app em que o resultado aparece.
// O primeiro desenho (o do build) já é a primeira cena inteira, sem depender do navegador. O movimento só começa com
// COM_MOVIMENTO e com a conversa à vista, passa uma vez pelas cenas e para; o botão pausa e continua. Sem movimento,
// as abas trocam as cenas prontas.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Pause, Play } from 'lucide-react';
import { CENAS } from '../../ia.js';
import { COM_MOVIMENTO } from '../../movimento.js';
import { CelularQueTroca } from '../aparelho/Aparelho.jsx';
import styles from './Ia.module.css';

const LETRAS_POR_PASSO = 2;
const TEMPO = { letra: 34, pensa: 1100, espera: 6500, primeira: 4200 };
const PRONTA = { cena: 0, fase: 'pronta', letras: 0 };

const comMovimento = () => window.matchMedia?.(COM_MOVIMENTO).matches ?? false;

// O fio: da etiqueta do resultado (na conversa) até o alvo (na tela do app). Ao lado, sai pela ponta da etiqueta, desce
// ou sobe no vão e entra no alvo; embaixo (celular), desce pela margem. Medido na página: muda com a largura e a cena.
function caminhoDoFio(palco, etiqueta, alvo) {
    const p = palco.getBoundingClientRect();
    const e = etiqueta.getBoundingClientRect();
    const a = alvo.getBoundingClientRect();
    const y = a.top + a.height / 2 - p.top;
    if (a.top > e.bottom) {
        const x = e.left + 26 - p.left;
        const fim = a.left - p.left;
        const raio = Math.min(16, Math.abs(fim - x));
        return { d: `M${x} ${e.bottom - p.top}V${y - raio}Q${x} ${y} ${x + raio} ${y}H${fim}`, x: fim, y };
    }
    const direita = a.left > e.right;
    const sinal = direita ? 1 : -1;
    const x0 = (direita ? e.right : e.left) - p.left;
    const x1 = (direita ? a.left : a.right) - p.left;
    const y0 = e.top + e.height / 2 - p.top;
    // O trecho em pé fica no vão entre a conversa e o aparelho, sem passar por cima do pedido.
    const meio = x1 - sinal * Math.min(58, Math.abs(x1 - x0) / 2);
    const desce = Math.sign(y - y0) || 1;
    const raio = Math.min(16, Math.abs(y - y0) / 2, Math.abs(meio - x0));
    return {
        d: `M${x0} ${y0}H${meio - sinal * raio}Q${meio} ${y0} ${meio} ${y0 + desce * raio}V${y - desce * raio}Q${meio} ${y} ${meio + sinal * raio} ${y}H${x1}`,
        x: x1,
        y,
    };
}

function useFio(palco, estado, avistado) {
    const [fio, setFio] = useState(null);
    useLayoutEffect(() => {
        const raiz = palco.current;
        const medir = () => {
            const etiqueta = raiz.querySelector('[data-cena-ativa] [data-etiqueta]');
            const alvo = raiz.querySelector('[data-alvo]');
            setFio(etiqueta && alvo ? caminhoDoFio(raiz, etiqueta, alvo) : null);
        };
        medir();
        const olho = new ResizeObserver(medir);
        // Cada lado também: a fonte que chega depois muda a conversa sem mudar a altura do conjunto.
        [raiz, ...raiz.children, ...raiz.querySelectorAll('h1, p')].forEach((e) => olho.observe(e));
        // A fonte e as imagens que chegam depois também podem só mudar as coisas de lugar.
        let vivo = true;
        document.fonts?.ready.then(() => { if (vivo) medir(); });
        window.addEventListener('load', medir);
        return () => {
            vivo = false;
            olho.disconnect();
            window.removeEventListener('load', medir);
        };
    }, [palco, estado.cena, estado.fase, avistado]);
    return fio;
}

export default function ConversaViva({ codigo, convite, children }) {
    const { t } = useTranslation();
    const palco = useRef(null);
    const [estado, setEstado] = useState(PRONTA);
    const [tocando, setTocando] = useState(false);
    const [avistado, setAvistado] = useState(false);
    const texto = (cena, campo) => t(`ia.demo.cenas.${CENAS[cena].id}.${campo}`);
    const tamanho = texto(estado.cena, 'pedido').length;
    const fio = useFio(palco, estado, avistado);

    // Começa quando a conversa está à vista (uma vez só) e fica parada enquanto está fora da tela.
    const comecou = useRef(false);
    useEffect(() => {
        const olho = new IntersectionObserver((avisos) => {
            const e = avisos.at(-1); // numa rolagem rápida chegam vários de uma vez
            setAvistado(e.isIntersecting);
            if (e.isIntersecting && !comecou.current && comMovimento()) {
                comecou.current = true;
                setTocando(true);
            }
        }, { threshold: 0.35 });
        olho.observe(palco.current);
        return () => olho.disconnect();
    }, []);

    const { cena, fase, letras } = estado;
    const primeira = useRef(true);
    useEffect(() => {
        if (!avistado) return undefined;
        let depois = null;
        if (fase === 'pede') {
            depois = letras < tamanho
                ? [TEMPO.letra, () => setEstado((s) => ({ ...s, letras: s.letras + LETRAS_POR_PASSO }))]
                : [TEMPO.pensa, () => setEstado((s) => ({ ...s, fase: 'pronta' }))];
        } else if (tocando) {
            depois = [primeira.current ? TEMPO.primeira : TEMPO.espera, () => {
                primeira.current = false;
                const proxima = (cena + 1) % CENAS.length;
                // Uma volta e para, na primeira cena.
                if (proxima === 0) setTocando(false);
                setEstado({ cena: proxima, fase: proxima === 0 ? 'pronta' : 'pede', letras: 0 });
            }];
        }
        if (!depois) return undefined;
        const id = window.setTimeout(depois[1], depois[0]);
        return () => window.clearTimeout(id);
    }, [avistado, tocando, cena, fase, letras, tamanho]);

    const escolher = (n) => {
        primeira.current = false;
        setTocando(false);
        setEstado({ cena: n, fase: comMovimento() && n !== cena ? 'pede' : 'pronta', letras: 0 });
    };
    // Continuar da última cena recomeça a volta; pausar no meio de um pedido o termina na hora.
    const tocar = () => {
        primeira.current = false;
        if (tocando) {
            setTocando(false);
            setEstado({ cena, fase: 'pronta', letras: 0 });
            return;
        }
        setTocando(true);
        setEstado({ cena: (cena + 1) % CENAS.length, fase: 'pede', letras: 0 });
    };

    // Enquanto o pedido é escrito, o celular ainda mostra a tela em que estava.
    const [telaAtiva, setTelaAtiva] = useState(0);
    if (fase === 'pronta' && telaAtiva !== cena) setTelaAtiva(cena);
    const { alvo } = CENAS[cena];

    return (
        <div ref={palco} className={styles.palco}>
            <div className={styles.lado}>
                {children}
                {convite}
                <div className={styles.comandos}>
                    <div className={styles.abas} role="group" aria-label={t('ia.demo.escolher')}>
                        {CENAS.map((c, n) => (
                            <button key={c.id} type="button" aria-pressed={n === cena} onClick={() => escolher(n)}>{texto(n, 'aba')}</button>
                        ))}
                    </div>
                    <button type="button" className={styles.tocar} onClick={tocar} aria-label={t(tocando ? 'ia.demo.pausar' : 'ia.demo.continuar')}>
                        {tocando ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" className="seta" />}
                    </button>
                </div>
                {/* As três conversas ocupam o mesmo lugar: a altura é a da maior e nada pula na troca. */}
                <div className={styles.conversas}>
                    {CENAS.map((c, n) => {
                        const ativa = n === cena;
                        const pedido = texto(n, 'pedido');
                        const escrito = ativa && fase === 'pede' ? letras : pedido.length;
                        const pensando = ativa && fase === 'pede' && letras >= pedido.length;
                        return (
                            <div key={c.id} className={styles.conversa} data-cena-ativa={ativa || undefined}>
                                <p className={styles.pedido}>
                                    <span className="somente-leitor">{t('ia.demo.voce')}: </span>
                                    {pedido.slice(0, escrito)}
                                    {escrito < pedido.length && <span className={styles.porEscrever}>{pedido.slice(escrito)}</span>}
                                </p>
                                <div className={styles.resposta}>
                                    {pensando && <p className={styles.pensando}>{t('ia.demo.pensando')}</p>}
                                    <div className={styles.dita} data-espera={(ativa && fase === 'pede') || undefined}>
                                        <p className={styles.quem}>{t('ia.demo.ia')}</p>
                                        <p>{texto(n, 'resposta')}</p>
                                        <p className={styles.etiqueta} data-etiqueta>
                                            <Check size={18} strokeWidth={2.4} aria-hidden="true" />
                                            {texto(n, 'registro')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className={styles.aparelho}>
                <CelularQueTroca codigo={codigo} telas={CENAS.map((c, n) => ({ tela: c.tela, alt: texto(n, 'tela') }))} ativa={telaAtiva}>
                    {fase === 'pronta' && (
                        <span
                            key={cena}
                            data-alvo
                            className={styles.alvo}
                            style={{ left: `${alvo.x}%`, top: `${alvo.y}%`, width: `${alvo.l}%`, height: `${alvo.a}%` }}
                        />
                    )}
                </CelularQueTroca>
            </div>
            {fio && (
                <svg className={styles.fio} aria-hidden="true">
                    <path key={cena} d={fio.d} pathLength="1" />
                    <circle cx={fio.x} cy={fio.y} r="5" />
                </svg>
            )}
        </div>
    );
}
