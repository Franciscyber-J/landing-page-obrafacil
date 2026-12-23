import { useEffect } from 'react';
import { COM_MOVIMENTO } from '../../movimento/index.js';

// Liga os lugares vivos da página: baixa o desenhista quando o navegador estiver folgado e desliga tudo ao sair.
export function useMaquete(raiz) {
    useEffect(() => {
        const html = document.documentElement;
        const lugares = [...(raiz.current?.querySelectorAll('[data-palco]') ?? [])];
        const semDesenho = () => html.removeAttribute('data-maquete');
        if (!lugares.length || !window.matchMedia?.(COM_MOVIMENTO).matches || !window.WebGLRenderingContext) {
            semDesenho();
            return undefined;
        }
        let parar = null;
        let vivo = true;
        const comecar = () => import('./cena.js')
            .then(({ iniciarMaquete }) => {
                if (!vivo) return;
                parar = iniciarMaquete(lugares);
                html.setAttribute('data-maquete', 'viva');
            })
            .catch(semDesenho);
        // No Safari não há requestIdleCallback: um quadro depois serve.
        const id = window.requestIdleCallback ? window.requestIdleCallback(comecar, { timeout: 1200 }) : window.setTimeout(comecar, 60);
        return () => {
            vivo = false;
            if (window.cancelIdleCallback) window.cancelIdleCallback(id);
            else window.clearTimeout(id);
            parar?.();
            semDesenho();
        };
    }, [raiz]);
}
