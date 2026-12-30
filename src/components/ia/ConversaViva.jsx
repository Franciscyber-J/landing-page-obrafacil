// A abertura da página da IA: o título (children), a conversa e o convite de um lado e o app do outro (no celular, o
// convite vem depois do app). A pessoa escreve o pedido, a resposta chega, um fio laranja vai da resposta até o celular e o
// resultado aparece no lugar dele no app.
// O primeiro desenho (o do build) já é a primeira cena inteira, sem depender do navegador. O movimento só começa com
// COM_MOVIMENTO e com a conversa bem à vista, passa uma vez pelas cenas e para; o fio espera o celular estar à vista. Fora da
// tela tudo para, e a volta recomeça do pedido. O botão pausa e continua. Sem movimento, as abas trocam as cenas prontas.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Pause, Play } from 'lucide-react';
import { CENAS, alvoDaCena } from '../../ia.js';
import { horaDaParte, sairEChegar } from '../../movimento.js';
import { enderecoDaTela } from '../../telas.js';
import useAVista, { comMovimento } from '../../useAVista.js';
import { CelularQueTroca } from '../aparelho/Aparelho.jsx';
import styles from './Ia.module.css';

// Em ms. respiro: antes da primeira letra. chega: a resposta aparecendo. fio: do começo do fio até o resultado pousar. sai: a cena
// indo embora antes da próxima.
const TEMPO = { respiro: 650, pensa: 900, chega: 700, fio: 1750, espera: 5200, sai: 280 };
// Quanto leva para escrever um pedido: 20 ms por letra, sem passar destes limites. Um pedido curto (o japonês e o chinês dizem o
// mesmo com menos letras) não voa, e um comprido não cansa.
const ESCRITA = { letra: 20, menos: 1300, mais: 2400 };
// As fases de uma cena: 'espera' (nada escrito) → 'pede' (letra por letra) → 'pensa' → 'chega' (a resposta) → 'fio' (o fio e o
// resultado) → 'pronta' (a cena inteira, parada: é também o primeiro desenho) → 'sai' (só quando vem outra).
// 'volta': a primeira cena surgindo inteira, no fim da volta.
const PRONTA = { cena: 0, fase: 'pronta', letras: 0 };
const VOLTA = { cena: 0, fase: 'volta', letras: 0 };
const COMECO = { cena: 0, fase: 'espera', letras: 0 };
const ESCREVENDO = ['espera', 'pede', 'pensa'];

// As letras como a pessoa as vê: no hindi e no tailandês, a consoante com as marcas dela; escrever meia letra mudaria o desenho no meio.
function emLetras(texto, codigo) {
    if (typeof Intl.Segmenter !== 'function') return Array.from(texto);
    return Array.from(new Intl.Segmenter(codigo, { granularity: 'grapheme' }).segment(texto), (s) => s.segment);
}

// Quanto do fio cada trecho leva, em ms, dentro do tempo dele.
const DO_FIO = 1000;

// O caminho do fio: da etiqueta do resultado (na conversa) até o alvo (na tela do app). Ao lado, sai pela ponta da etiqueta, desce
// ou sobe no vão e entra no alvo; embaixo (celular), desce pela margem. Medido na página: muda com a largura e a cena.
// de, ate: a parte do caminho inteiro em que cada trecho fica, pelo comprimento dele. O fio sai devagar, corre e chega devagar, sem
// parar nas curvas.
function noTempo(trechos) {
    const tamanho = (t) => Math.max(t.l, t.a);
    const total = trechos.reduce((s, t) => s + tamanho(t), 0) || 1;
    let de = 0;
    return trechos.map((t) => {
        const ate = Math.min(1, de + tamanho(t) / total);
        const pronto = { ...t, de, ate };
        de = ate;
        return pronto;
    });
}

// trechos: as caixas que descobrem o fio uma depois da outra, só com transform.
const BEIRA = 5;
function caminhoDoFio(palco, etiqueta, alvo) {
    const p = palco.getBoundingClientRect();
    const e = etiqueta.getBoundingClientRect();
    const a = alvo.getBoundingClientRect();
    const y = a.top + a.height / 2 - p.top;
    const caixa = (xa, xb, ya, yb, sentido) => ({
        x: Math.min(xa, xb) - (sentido === 'baixo' || sentido === 'cima' ? BEIRA : 0),
        y: Math.min(ya, yb) - (sentido === 'direita' || sentido === 'esquerda' ? BEIRA : 0),
        l: Math.abs(xb - xa) + (sentido === 'baixo' || sentido === 'cima' ? 2 * BEIRA : 0),
        a: Math.abs(yb - ya) + (sentido === 'direita' || sentido === 'esquerda' ? 2 * BEIRA : 0),
        sentido,
    });
    if (a.top > e.bottom) {
        // Pela margem do começo da linha: a esquerda ou, no árabe e no hebraico, a direita.
        const daDireita = getComputedStyle(palco).direction === 'rtl';
        const x = (daDireita ? e.right - 26 : e.left + 26) - p.left;
        const y0 = e.bottom - p.top;
        const fim = (daDireita ? a.right : a.left) - p.left;
        const lado = daDireita ? -1 : 1;
        const raio = Math.min(16, Math.abs(fim - x));
        const curva = x + lado * raio;
        return {
            d: `M${x} ${y0}V${y - raio}Q${x} ${y} ${curva} ${y}H${fim}`,
            x: fim,
            y,
            trechos: noTempo([
                caixa(x, x + lado * Math.max(0, raio - BEIRA), y0, y + BEIRA, 'baixo'),
                caixa(curva, fim, y, y, fim >= curva ? 'direita' : 'esquerda'),
            ]),
        };
    }
    const direita = a.left > e.right;
    const sinal = direita ? 1 : -1;
    const lado = direita ? 'direita' : 'esquerda';
    const x0 = (direita ? e.right : e.left) - p.left;
    const x1 = (direita ? a.left : a.right) - p.left;
    const y0 = e.top + e.height / 2 - p.top;
    // O trecho em pé fica no vão entre a conversa e o aparelho, sem passar por cima do pedido.
    const meio = x1 - sinal * Math.min(58, Math.abs(x1 - x0) / 2);
    const desce = Math.sign(y - y0) || 1;
    const raio = Math.min(16, Math.abs(y - y0) / 2, Math.abs(meio - x0));
    const vao = Math.max(0, raio - BEIRA);
    return {
        d: `M${x0} ${y0}H${meio - sinal * raio}Q${meio} ${y0} ${meio} ${y0 + desce * raio}V${y - desce * raio}Q${meio} ${y} ${meio + sinal * raio} ${y}H${x1}`,
        x: x1,
        y,
        trechos: noTempo([
            caixa(x0, meio - sinal * raio, y0, y0, lado),
            caixa(meio - vao, meio + vao, y0 - desce * BEIRA, y + desce * BEIRA, desce > 0 ? 'baixo' : 'cima'),
            caixa(meio + sinal * raio, x1, y, y, lado),
        ]),
    };
}

// O fio sendo puxado: cada trecho é uma janela que corre no sentido dele, com o desenho parado por dentro (a janela vai para um lado
// e o desenho para o outro, na mesma conta).
const SENTIDOS = { direita: ['X', -1], esquerda: ['X', 1], baixo: ['Y', -1], cima: ['Y', 1] };
const QUADROS_DO_TRECHO = 24;
function FioCorrendo({ fio }) {
    const raiz = useRef(null);
    useLayoutEffect(() => {
        const lista = fio.trechos.flatMap((t, n) => {
            const [eixo, sinal] = SENTIDOS[t.sentido];
            const [comeca, termina] = [horaDaParte(t.de), horaDaParte(t.ate)];
            const horas = Array.from({ length: QUADROS_DO_TRECHO + 1 }, (_, k) => k / QUADROS_DO_TRECHO);
            // Quanto do trecho falta descobrir em cada hora.
            const falta = horas.map((h) => (1 - Math.min(1, Math.max(0, (sairEChegar(comeca + (termina - comeca) * h) - t.de) / (t.ate - t.de || 1)))) * 100);
            const tempo = { delay: comeca * DO_FIO, duration: Math.max(1, (termina - comeca) * DO_FIO), fill: 'both' };
            const janela = raiz.current.children[n].firstChild;
            return [[janela, sinal], [janela.firstChild, -sinal]]
                .map(([quem, s]) => quem.animate(falta.map((f) => ({ transform: `translate${eixo}(${s * f}%)` })), tempo));
        });
        return () => lista.forEach((a) => a.cancel());
    }, [fio]);
    return (
        <div ref={raiz} className={styles.fioCorrendo} aria-hidden="true">
            {fio.trechos.map((t, n) => (
                <div key={n} className={styles.trecho} style={{ left: t.x, top: t.y, width: t.l, height: t.a }}>
                    <div><div><svg style={{ left: -t.x, top: -t.y }}><path d={fio.d} /></svg></div></div>
                </div>
            ))}
            <svg className={styles.ponta}><circle cx={fio.x} cy={fio.y} r="5" /></svg>
        </div>
    );
}

// O resultado que aparece: um pedaço da própria tela do app, que pousa no lugar dele. Até lá, o fundo do app fica no lugar.
function Pousa({ codigo, tela, alvo, pousando }) {
    const imagem = { left: `${(-100 * alvo.x) / alvo.l}%`, top: `${(-100 * alvo.y) / alvo.a}%`, width: `${10000 / alvo.l}%`, height: `${10000 / alvo.a}%` };
    return (
        <>
            <span className={styles.lugarVago} style={{ top: `${alvo.y - 0.6}%`, height: `${alvo.a + 1.8}%` }} />
            {pousando && (
                <span className={styles.pousando} style={{ left: `${alvo.x}%`, top: `${alvo.y}%`, width: `${alvo.l}%`, height: `${alvo.a}%` }}>
                    {[['claro', 'no-claro'], ['escuro', 'no-escuro']].map(([tema, classe]) => (
                        <img key={tema} className={classe} src={enderecoDaTela(codigo, tela, tema)} alt="" style={imagem} />
                    ))}
                </span>
            )}
        </>
    );
}

function useFio(palco, estado) {
    const [fio, setFio] = useState(null);
    useLayoutEffect(() => {
        const raiz = palco.current;
        const medir = () => {
            const etiqueta = raiz.querySelector('[data-cena-ativa] [data-etiqueta]');
            const alvo = raiz.querySelector('[data-lugar]');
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
    }, [palco, estado.cena, estado.fase]);
    return fio;
}

export default function ConversaViva({ codigo, convite, children }) {
    const { t } = useTranslation();
    const palco = useRef(null);
    const conversas = useRef(null);
    const lugar = useRef(null);
    const [estado, setEstado] = useState(PRONTA);
    const [tocando, setTocando] = useState(false);
    // Onde a pessoa está olhando: a conversa e, no celular, o aparelho mais embaixo.
    const [vista, setVista] = useState('fora');
    const [celularAVista, setCelularAVista] = useState(false);
    const escolheu = useRef(false);
    const comecou = useRef(false);
    const escrito = useRef({ cena: null, letras: 0 });
    // Os valores que a resposta das contas cita são os da tela do idioma.
    const valores = t('demonstracao.contas', { returnObjects: true });
    const texto = (cena, campo) => t(`ia.demo.cenas.${CENAS[cena].id}.${campo}`, valores);
    const { cena, fase, letras } = estado;
    const escrita = texto(cena, 'pedido');
    const letrasDoPedido = useMemo(() => emLetras(escrita, codigo), [escrita, codigo]);
    const tamanho = letrasDoPedido.length;
    const fio = useFio(palco, estado);

    // Fora da tela, volta para antes do pedido (a menos que a pessoa tenha escolhido uma cena); ao chegar, começa.
    useAVista(palco, useCallback((v) => {
        if (v !== 'fora' || escolheu.current) return;
        comecou.current = false;
        setTocando(false);
        setEstado(COMECO);
    }, []));
    useAVista(conversas, useCallback((v) => {
        setVista(v);
        if (v !== 'bem' || escolheu.current || comecou.current) return;
        comecou.current = true;
        setTocando(true);
        setEstado(COMECO);
    }, []), 0.7);
    useAVista(lugar, useCallback((v) => setCelularAVista(v === 'bem'), []), 0.4);

    // Cada fase chama a seguinte. Fora da vista, nenhuma anda.
    useEffect(() => {
        if (vista === 'fora' && !celularAVista) return undefined;
        const ir = (novo) => setEstado((s) => ({ ...s, ...novo }));
        const correu = celularAVista && vista !== 'bem' && ESCREVENDO.includes(fase);
        // A escrita anda pelo relógio, não por passos: no ritmo da tela, sem engasgar se um quadro atrasar.
        if (fase === 'pede' && !correu) {
            const dura = Math.min(ESCRITA.mais, Math.max(ESCRITA.menos, tamanho * ESCRITA.letra));
            // Rolar a página no meio da escrita não a faz recomeçar.
            if (escrito.current.cena !== cena) escrito.current = { cena, letras: 0 };
            let quadro = 0;
            let comeco = null;
            const andar = (agora) => {
                comeco ??= agora - (escrito.current.letras / tamanho) * dura;
                const n = Math.min(tamanho, Math.floor(((agora - comeco) / dura) * tamanho));
                escrito.current.letras = n;
                setEstado((s) => (s.letras === n ? s : { ...s, letras: n }));
                if (n < tamanho) quadro = requestAnimationFrame(andar);
                else ir({ fase: 'pensa', letras: 0 });
            };
            quadro = requestAnimationFrame(andar);
            return () => cancelAnimationFrame(quadro);
        }
        if (fase !== 'pede') escrito.current = { cena: null, letras: 0 };
        let depois = null;
        // Quem desceu depressa e já olha o celular não fica diante do Diário vazio: vai direto para o fio.
        if (correu) depois = [400, () => ir({ fase: 'fio' })];
        else if (fase === 'espera') depois = tocando && [TEMPO.respiro, () => ir({ fase: 'pede' })];
        else if (fase === 'pensa') depois = [TEMPO.pensa, () => ir({ fase: 'chega' })];
        else if (fase === 'chega') depois = celularAVista && [TEMPO.chega, () => ir({ fase: 'fio' })];
        else if (fase === 'fio') depois = [TEMPO.fio, () => ir({ fase: 'pronta' })];
        else if (fase === 'sai') {
            depois = [TEMPO.sai, () => {
                const proxima = (cena + 1) % CENAS.length;
                // Uma volta e para, na primeira cena.
                if (proxima === 0) setTocando(false);
                setEstado(proxima === 0 ? VOLTA : { cena: proxima, fase: 'pede', letras: 0 });
            }];
        } else if (fase === 'volta') depois = [TEMPO.sai, () => ir({ fase: 'pronta' })];
        else if (tocando) depois = [TEMPO.espera, () => ir({ fase: 'sai' })];
        if (!depois) return undefined;
        const id = window.setTimeout(depois[1], depois[0]);
        return () => window.clearTimeout(id);
    }, [vista, celularAVista, tocando, cena, fase, tamanho]);

    const escolher = (n) => {
        escolheu.current = true;
        setTocando(false);
        setEstado({ cena: n, fase: comMovimento() && n !== cena ? 'pede' : 'pronta', letras: 0 });
    };
    // Continuar da última cena recomeça a volta; pausar no meio de um pedido o termina na hora.
    const tocar = () => {
        if (tocando) {
            escolheu.current = true;
            setTocando(false);
            setEstado({ cena, fase: 'pronta', letras: 0 });
            return;
        }
        escolheu.current = false;
        setTocando(true);
        setEstado({ cena, fase: 'sai', letras: 0 });
    };

    // Enquanto o pedido é escrito e respondido, o celular ainda mostra a tela em que estava. Na primeira cena, o Diário ainda sem o
    // rascunho.
    const [telaAtiva, setTelaAtiva] = useState(0);
    if ((!ESCREVENDO.includes(fase) || cena === 0) && telaAtiva !== cena) setTelaAtiva(cena);
    const { tela } = CENAS[cena];
    const alvo = alvoDaCena(codigo, CENAS[cena]);
    // O fio e o contorno: na chegada, na cena pronta e, saindo devagar, quando ela vai embora ou recomeça.
    const comResultado = !['pede', 'pensa', 'chega'].includes(fase);
    const noAlvo = { left: `${alvo.x}%`, top: `${alvo.y}%`, width: `${alvo.l}%`, height: `${alvo.a}%` };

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
                <div ref={conversas} className={styles.conversas}>
                    {CENAS.map((c, n) => {
                        const ativa = n === cena;
                        const pedido = texto(n, 'pedido');
                        const escrevendo = ativa && (fase === 'espera' || fase === 'pede');
                        const jaEscrito = escrevendo ? letrasDoPedido.slice(0, letras).join('') : pedido;
                        return (
                            <div key={c.id} className={styles.conversa} data-cena-ativa={ativa || undefined} data-fase={ativa && fase !== 'pronta' ? fase : undefined}>
                                <p className={styles.pedido}>
                                    <span className="somente-leitor">{t('ia.demo.voce')}: </span>
                                    {jaEscrito}
                                    {escrevendo && <span className={styles.porEscrever} data-some={fase === 'espera' || undefined}>{pedido.slice(jaEscrito.length)}</span>}
                                </p>
                                <div className={styles.resposta}>
                                    {ativa && fase === 'pensa' && <p className={styles.pensando}>{t('ia.demo.pensando')}</p>}
                                    <div className={styles.dita}>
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
                    {tela === 'ia_diario' && !['pronta', 'sai', 'volta'].includes(fase) && <Pousa codigo={codigo} tela={tela} alvo={alvo} pousando={fase === 'fio'} />}
                    <span ref={lugar} data-lugar className={styles.lugar} style={noAlvo} />
                    {comResultado && <span key={cena} className={styles.alvo} data-fase={fase === 'pronta' ? undefined : fase} style={noAlvo} />}
                </CelularQueTroca>
            </div>
            {fio && fase === 'fio' && <FioCorrendo key={cena} fio={fio} />}
            {fio && comResultado && fase !== 'fio' && (
                <svg className={styles.fio} data-fase={fase === 'pronta' ? undefined : fase} aria-hidden="true">
                    <path d={fio.d} />
                    <circle cx={fio.x} cy={fio.y} r="5" />
                </svg>
            )}
        </div>
    );
}
