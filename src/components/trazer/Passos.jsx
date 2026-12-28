// Os três passos. Com movimento, acendem na ordem da história da planilha: a linha em cima de cada um se enche no tempo dele e o
// número acende. No celular eles ficam embaixo da planilha: se a história passou antes de a pessoa chegar, contam na hora em que ela
// chega, um depois do outro.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PASSOS_DE_TRAZER } from '../../trazer.js';
import useAVista from '../../useAVista.js';
import styles from './Trazer.module.css';

const ATRASADO = 620;

export default function Passos({ passo, leitura, escolhe }) {
    const { t } = useTranslation();
    const lista = useRef(null);
    const [vista, setVista] = useState(false);
    // O último passo que acendeu na tela, e em quanto tempo.
    const [aceso, setAceso] = useState({ n: 0, dura: 0 });
    useAVista(lista, useCallback((v) => setVista(v === 'bem'), []), 0.45);

    // A história voltou ao começo.
    if (passo !== null && passo < aceso.n) setAceso({ n: passo, dura: passo === 1 ? escolhe : 0 });

    useEffect(() => {
        if (!vista || passo === null || aceso.n >= passo) return undefined;
        const n = aceso.n + 1;
        const noTempo = n === passo;
        const dura = noTempo ? { 1: escolhe, 2: leitura }[n] ?? ATRASADO : ATRASADO;
        // Atrasado: espera a linha do anterior terminar.
        const id = window.setTimeout(() => setAceso({ n, dura }), aceso.n && aceso.dura === ATRASADO ? ATRASADO : 0);
        return () => window.clearTimeout(id);
    }, [vista, passo, aceso, leitura, escolhe]);

    return (
        <ol ref={lista} className={styles.passos} data-conta={passo === null ? undefined : 'sim'}>
            {PASSOS_DE_TRAZER.map((id, n) => (
                <li key={id} data-aceso={n < aceso.n || undefined} style={n === aceso.n - 1 ? { '--dura': `${aceso.dura}ms` } : undefined}>
                    <i aria-hidden="true" />
                    <h3><span>{n + 1}</span>{t(`trazer.passos.${id}.titulo`)}</h3>
                    <p>{t(`trazer.passos.${id}.texto`)}</p>
                </li>
            ))}
        </ol>
    );
}
