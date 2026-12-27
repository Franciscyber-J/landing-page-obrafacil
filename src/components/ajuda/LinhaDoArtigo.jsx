import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { iconeDoArtigo } from '../../ajuda/assunto.js';
import { IconeEmRelevo } from './IconeDaAjuda.jsx';
import styles from './Ajuda.module.css';

// Uma linha da Central: o ícone do artigo em relevo, o título e a seta (o resumo fica no alto do artigo e na busca).
// A mesma em toda lista: grupos do assunto, essenciais, "Artigos relacionados", "Leia antes" e "Veja também" (com rotulo).
export default function LinhaDoArtigo({ para, titulo, modulo, id, rotulo = null, semIcone = false }) {
    return (
        <Link to={para} className={styles.linhaArtigo}>
            {!semIcone && <IconeEmRelevo nome={iconeDoArtigo(modulo, id)} />}
            <span className={styles.linhaTexto}>
                {rotulo && <span className={styles.linhaRotulo}>{rotulo}</span>}
                {titulo}
            </span>
            <ChevronRight size={18} aria-hidden="true" className={`${styles.linhaSeta} seta`} />
        </Link>
    );
}
