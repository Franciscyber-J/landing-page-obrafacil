// Diz quando uma parte da página chega bem à vista e quando sai, para o movimento começar na hora em que a pessoa olha e
// parar fora da tela. Sem COM_MOVIMENTO (menos movimento, navegador antigo) nunca chama: a página fica pronta e parada.
import { useEffect, useRef } from 'react';
import { COM_MOVIMENTO } from './movimento.js';

export const comMovimento = () => typeof IntersectionObserver !== 'undefined' && (window.matchMedia?.(COM_MOVIMENTO).matches ?? false);

const DEGRAUS = Array.from({ length: 21 }, (_, i) => i / 20);

// Do que dá para ver da parte na tela (ela pode ser mais alta que a tela), quanto está à vista: de 0 a 1.
export function parteAVista({ altura, visivel, tela }) {
    const cabe = Math.min(altura, tela);
    return cabe > 0 ? visivel / cabe : 0;
}

// aoMudar(estado, { abaixo }): 'fora', 'parte' ou 'bem' (a partir de `bem`). abaixo: a parte ainda está para baixo da tela.
export default function useAVista(ref, aoMudar, bem = 0.6) {
    const avisar = useRef(aoMudar);
    useEffect(() => { avisar.current = aoMudar; });
    useEffect(() => {
        if (!comMovimento() || !ref.current) return undefined;
        let ultimo = null;
        const olho = new IntersectionObserver((avisos) => {
            const e = avisos.at(-1); // numa rolagem rápida chegam vários de uma vez: vale o último
            const parte = parteAVista({
                altura: e.boundingClientRect.height,
                visivel: e.intersectionRect.height,
                tela: e.rootBounds?.height ?? window.innerHeight,
            });
            const estado = !e.isIntersecting ? 'fora' : parte >= bem ? 'bem' : 'parte';
            if (estado === ultimo) return;
            ultimo = estado;
            avisar.current(estado, { abaixo: e.boundingClientRect.top > 0 });
        }, { threshold: DEGRAUS });
        olho.observe(ref.current);
        return () => olho.disconnect();
    }, [ref, bem]);
}
