// A maquete na página. <Desenho> é a imagem pronta (public/maquete/<nome>_<claro|escuro>.webp), que é o que quase todos os
// lugares usam. <MaqueteViva> é um lugar com a própria tela dentro do fluxo da página: por baixo tem a imagem pronta (sem
// script, sem WebGL ou com "menos movimento" é ela que fica) e, quando o desenho 3D chega, ele aparece no lugar dela.
// As duas são só enfeite: o texto ao lado diz tudo.
import { publico } from '../../publico.js';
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

// espera: enquanto o desenho 3D não chega, a imagem pronta fica escondida (a abertura e as camadas, que começam desmontadas).
// As que só giram (cena.js, GIRO) mostram a imagem, que é o ângulo de leitura delas.
export function MaqueteViva({ nome, className = '', logo = false, espera = false }) {
    return (
        <div className={`${styles.palco} ${espera ? styles.espera : ''} ${className}`} data-palco={nome} aria-hidden="true">
            <Desenho nome={nome} logo={logo} />
            <canvas />
        </div>
    );
}
