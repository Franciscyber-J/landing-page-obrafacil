// A maquete na página. <Desenho> é a imagem pronta (public/maquete/<nome>_<claro|escuro>.webp), que é o que quase todos os
// lugares usam. <MaqueteViva> é um lugar com a própria tela dentro do fluxo da página: por baixo tem a imagem pronta (sem
// script, sem WebGL ou com "menos movimento" é ela que fica) e, quando o desenho 3D chega, ele aparece no lugar dela.
// As duas são só enfeite: o texto ao lado diz tudo.
import { useEffect } from 'react';
import { publico } from '../../publico.js';
import { COM_MOVIMENTO } from '../../movimento/index.js';
import styles from './Maquete.module.css';

const TEMAS = [['claro', 'no-claro'], ['escuro', 'no-escuro']];

export function Desenho({ nome, className = '', largura, altura, logo = false }) {
    return TEMAS.map(([tema, classe]) => (
        <img
            key={tema}
            className={`${classe} ${className}`}
            src={publico(`maquete/${nome}_${tema}.webp`)}
            alt=""
            aria-hidden="true"
            width={largura}
            height={altura}
            loading={logo ? undefined : 'lazy'}
            decoding="async"
        />
    ));
}

export function Palco({ nome, className = '' }) {
    return <div className={`${styles.palco} ${className}`} aria-hidden="true"><Desenho nome={nome} /></div>;
}

export function MaqueteViva({ nome, className = '', logo = false }) {
    return (
        <div className={`${styles.palco} ${styles.viva} ${className}`} data-palco={nome} aria-hidden="true">
            <Desenho nome={nome} logo={logo} />
            <canvas />
        </div>
    );
}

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
