// Moldura de celular em volta do print do passo (src/ajuda/moldura.js): o corpo fino do aparelho e a tela de ponta a ponta. A hora, a
// câmera, os ícones e a barra de gestos ficam por cima da continuação do print (a primeira e a última linha dele); o print
// fica inteiro entre as duas faixas, e a marcação animada continua medindo só ele.
// Tudo o que é da moldura é enfeite (aria-hidden): para o leitor de tela existe só o texto alternativo do print.
// O primeiro desenho (build e hidratação) é sempre o estilo "furo"; o do aparelho de quem abre entra logo depois.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { HORA_DA_MOLDURA, estiloDaMoldura, pontasDoPrint } from '../../ajuda/moldura.js';
import PrintComMarcacao from './PrintComMarcacao.jsx';
import styles from './Ajuda.module.css';

const semMudanca = () => () => {};
const CLARA = { claridade: 1, fundo: null };

// Sinal, Wi-Fi e bateria: desenho genérico, igual nos dois estilos.
function IconesDeStatus() {
    return (
        <svg className={styles.celularIcones} viewBox="0 0 44 12" focusable="false">
            <path d="M1 9h2v3H1zM4.5 7h2v5h-2zM8 4.5h2V12H8zM11.5 2h2v10h-2z" />
            <path d="M22 11.6 16.6 5a8.4 8.4 0 0 1 10.8 0z" />
            <path d="M30.5 2.2h9.2a1.6 1.6 0 0 1 1.6 1.6v4.4a1.6 1.6 0 0 1-1.6 1.6h-9.2a1.6 1.6 0 0 1-1.6-1.6V3.8a1.6 1.6 0 0 1 1.6-1.6zm11.6 2.3h.6a.7.7 0 0 1 .7.7v1.6a.7.7 0 0 1-.7.7h-.6z" />
        </svg>
    );
}

// aoFalhar: a imagem não chegou.
export default function MolduraDoCelular({ src, alt, marcacao, aoFalhar }) {
    const estilo = useSyncExternalStore(semMudanca, () => estiloDaMoldura(), () => 'furo');
    const [pontas, setPontas] = useState({ topo: CLARA, base: CLARA });
    useEffect(() => {
        let valendo = true;
        pontasDoPrint(src).then((c) => { if (valendo && c) setPontas(c); });
        return () => { valendo = false; };
    }, [src]);
    // Com o véu da marcação, as faixas também escurecem: a hora fica clara.
    const veu = marcacao?.efeitos.includes('escurecer');
    const cor = (claridade) => (!veu && claridade > 0.18 ? 'escura' : 'clara');
    const faixa = ({ fundo }) => ({
        backgroundImage: fundo ? `linear-gradient(to right, ${fundo.map((c) => `rgb(${c.join(' ')})`).join(', ')})` : `url("${src}")`,
        ...(fundo && { backgroundSize: '100% 100%' }),
    });
    return (
        <figure className={styles.celular} data-moldura={estilo}>
            <div className={styles.celularTela}>
                <div className={styles.celularTopo} style={faixa(pontas.topo)} aria-hidden="true" />
                <PrintComMarcacao key={src} src={src} alt={alt} marcacao={marcacao} moldura={estilo} aoFalhar={aoFalhar} />
                <div className={styles.celularBase} style={faixa(pontas.base)} aria-hidden="true" />
                <div className={styles.celularStatus} data-cor={cor(pontas.topo.claridade)} aria-hidden="true" dir="ltr">
                    <span className={styles.celularHora}>{HORA_DA_MOLDURA}</span>
                    <span className={styles.celularCamera} />
                    <IconesDeStatus />
                </div>
                <div className={styles.celularGestosFaixa} data-cor={cor(pontas.base.claridade)} aria-hidden="true">
                    <span className={styles.celularGestos} />
                </div>
            </div>
        </figure>
    );
}
