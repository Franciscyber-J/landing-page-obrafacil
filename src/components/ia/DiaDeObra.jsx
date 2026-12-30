// "Um dia de obra": as horas e o que pedir em cada uma. A linha em cima de cada hora se enche conforme a página desce, uma depois
// da outra, como o dia passando. Só função da rolagem, com o amortecimento da maquete: parou de rolar, parou. Sem movimento, ficam as linhas de sempre.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MOMENTOS } from '../../ia.js';
import { amortecer } from '../../movimento.js';
import useAVista from '../../useAVista.js';
import styles from './Ia.module.css';

// A altura da tela em que o olho está: a hora que passa por ela é a de agora.
const OLHO = 0.62;

export default function DiaDeObra() {
    const { t } = useTranslation();
    const lista = useRef(null);
    const [perto, setPerto] = useState(false);
    const m = (id, campo) => t(`ia.dia.momentos.${id}.${campo}`);
    useAVista(lista, useCallback((v) => setPerto(v !== 'fora'), []));

    useEffect(() => {
        if (!perto) return undefined;
        const itens = [...lista.current.children];
        const linhas = itens.map((li) => li.querySelector('i'));
        let pedido = 0;
        let antes = 0;
        // Quantas horas do dia já passaram (2,4: duas inteiras e o começo da terceira). Um número só: a linha seguinte começa quando a
        // anterior termina, também com o amortecimento.
        let dia = null;
        const desenhar = (agora) => {
            pedido = 0;
            const olho = window.innerHeight * OLHO;
            // Primeiro lê tudo, depois escreve: a página não é medida duas vezes no mesmo quadro.
            const alvo = itens.map((li) => li.getBoundingClientRect())
                .reduce((soma, c) => soma + Math.min(1, Math.max(0, (olho - c.top) / c.height)), 0);
            dia = dia === null ? alvo : amortecer(dia, alvo, Math.min(64, Math.max(8, agora - antes)));
            antes = agora;
            linhas.forEach((linha, n) => { linha.style.transform = `scaleX(${Math.min(1, Math.max(0, dia - n)).toFixed(4)})`; });
            if (dia !== alvo) pedir();
        };
        const pedir = () => { pedido ||= requestAnimationFrame(desenhar); };
        desenhar(performance.now());
        window.addEventListener('scroll', pedir, { passive: true });
        window.addEventListener('resize', pedir);
        return () => {
            cancelAnimationFrame(pedido);
            window.removeEventListener('scroll', pedir);
            window.removeEventListener('resize', pedir);
        };
    }, [perto]);

    return (
        <ol ref={lista} className={styles.dia}>
            {MOMENTOS.map((id) => (
                <li key={id}>
                    <i aria-hidden="true" />
                    <h3><span>{m(id, 'hora')}</span> {m(id, 'quando')}</h3>
                    <div>
                        <p className={styles.frase}><q>{m(id, 'pedido')}</q></p>
                        <p className={styles.apoio}>{m(id, 'volta')}</p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
