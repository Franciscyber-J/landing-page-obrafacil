import { ESPELHADOS, ICONES } from '../../ajuda/icones.js';
import styles from './Ajuda.module.css';

// Os desenhos do app (src/ajuda/icones.js): linha de 1,75 numa grade de 24, na cor do texto. Só enfeite: o nome está ao lado.
export default function IconeDaAjuda({ nome, size = 22, className = '' }) {
    const partes = ICONES[nome] ?? ICONES.livro;
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className={`${className} ${ESPELHADOS.includes(nome) ? 'seta' : ''}`.trim() || undefined}
        >
            {partes.map(([Tag, atributos, cheia], i) => (
                <Tag key={i} {...atributos} {...(cheia ? { fill: 'currentColor', stroke: 'none' } : null)} />
            ))}
        </svg>
    );
}

// O ícone no bloco em relevo, como no app (lib/widgets/vidro/relevo.dart).
export function IconeEmRelevo({ nome, tamanho = 40 }) {
    return (
        <span className={styles.relevo} style={{ '--t': `${tamanho}px` }}>
            <IconeDaAjuda nome={nome} size={Math.round(tamanho * 0.55)} />
        </span>
    );
}
