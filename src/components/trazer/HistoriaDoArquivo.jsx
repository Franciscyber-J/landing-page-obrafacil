// A história do arquivo que vira obra: a planilha com o celular em cima e, embaixo, os três passos que acendem na ordem do que
// acontece nela (arquivo escolhido, a olhada, obra criada).
// O primeiro desenho (o do build) já é o fim: a planilha com os vistos, a tela inteira do app e os três passos. O movimento só
// acontece com COM_MOVIMENTO, quando a planilha está bem à vista; para fora da tela e recomeça na volta. O botão mostra de novo.
import { useCallback, useEffect, useRef, useState } from 'react';
import { cenaDoIdioma, leituraDaCena } from '../../trazer.js';
import useAVista, { comMovimento } from '../../useAVista.js';
import Passos from './Passos.jsx';
import PlanilhaViraObra, { COBRIR } from './PlanilhaViraObra.jsx';

// Em ms, antes do ritmo. escolhe: o arquivo escolhido. criada: o nome da obra no app.
const TEMPO = { escolhe: 1100, criada: 1500 };
// Com a planilha à vista, quanto espera para começar: um respiro; se a página abriu já com ela na tela, tempo de ler o título.
const RESPIRO = { chegou: 250, abriu: 1600 };

// fase: null (o fim, tudo parado) → 'espera' (a planilha cobre a tela, ainda longe da vista) → 'escolhe' (ou 'cobre', ao trocar de aba) → 'le' → 'criada' → null.
export default function HistoriaDoArquivo({ codigo, ritmo = 1 }) {
    const conjunto = useRef(null);
    const planilha = useRef(null);
    const [qual, setQual] = useState(0);
    const [fase, setFase] = useState(null);
    // O passo da história: 0 (nenhum ainda) a 3; null sem movimento.
    const [passo, setPasso] = useState(null);
    // Cada volta tem um número: a mesma cena de novo é outro desenho.
    const [volta, setVolta] = useState(0);
    // Pronta para começar assim que a planilha chegar bem à vista.
    const pronta = useRef(true);
    const respiro = useRef(0);
    const abriu = useRef(true);

    const comecar = useCallback((n, daFase) => {
        window.clearTimeout(respiro.current);
        pronta.current = false;
        setQual(n);
        setVolta((v) => v + 1);
        setFase(daFase);
    }, []);

    useAVista(conjunto, useCallback((v) => {
        if (v !== 'fora') return;
        window.clearTimeout(respiro.current);
        abriu.current = false;
        pronta.current = true;
        setFase('espera');
        setPasso(0);
    }, []));
    useAVista(planilha, useCallback((v) => {
        if (v === 'fora' || !pronta.current) return;
        // Já aparece, mas ainda não o bastante: a planilha cobre a tela e espera.
        setFase('espera');
        setPasso(0);
        window.clearTimeout(respiro.current);
        if (v === 'parte') {
            abriu.current = false;
            return;
        }
        respiro.current = window.setTimeout(() => {
            pronta.current = false;
            setVolta((n) => n + 1);
            setFase('escolhe');
            setPasso(1);
        }, abriu.current ? RESPIRO.abriu : RESPIRO.chegou);
    }, []), 0.55);

    useEffect(() => () => window.clearTimeout(respiro.current), []);

    useEffect(() => {
        if (!fase || fase === 'espera') return undefined;
        const { total } = leituraDaCena(cenaDoIdioma(codigo, qual), ritmo);
        const [dura, depois] = {
            escolhe: [TEMPO.escolhe * ritmo, () => { setFase('le'); setPasso(2); }],
            cobre: [COBRIR, () => setFase('le')],
            le: [total, () => { setFase('criada'); setPasso(3); }],
            criada: [TEMPO.criada * ritmo, () => setFase(null)],
        }[fase];
        const id = window.setTimeout(depois, dura);
        return () => window.clearTimeout(id);
    }, [codigo, fase, qual, volta, ritmo]);

    // Outra aba: o arquivo é o mesmo, então a planilha cobre a tela e a história vai direto para a leitura dela.
    const trocar = (n) => comecar(n, comMovimento() ? 'cobre' : null);
    const deNovo = () => {
        comecar(qual, 'escolhe');
        setPasso(1);
    };

    return (
        <div ref={conjunto}>
            <PlanilhaViraObra ref={planilha} codigo={codigo} qual={qual} fase={fase} volta={volta} ritmo={ritmo} aoTrocar={trocar} aoVerDeNovo={deNovo} />
            <Passos passo={passo} leitura={leituraDaCena(cenaDoIdioma(codigo, qual), ritmo).total} escolhe={TEMPO.escolhe * ritmo} />
        </div>
    );
}
