// "Comece por aqui": o artigo que mais ajuda quem chega ao assunto, com a tela de um dos passos dele no celular desenhado, que sai
// por baixo do cartão. Sem print (ou com a imagem que não chegou), o ícone do artigo fica no lugar.
import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { iconeDoArtigo } from '../../ajuda/assunto.js';
import { enderecoDoPrint } from '../../ajuda/dados.js';
import { IconeEmRelevo } from './IconeDaAjuda.jsx';
import MolduraDoCelular from './MolduraDoCelular.jsx';
import styles from './Ajuda.module.css';

// passos: os do artigo, ou null enquanto ele carrega (falhou: ele não veio). passo: a partir de 1.
export default function ComecePorAqui({ entrada, modulo, passos, falhou, passo, para }) {
    const { t } = useTranslation();
    const [semImagem, setSemImagem] = useState(false);
    const aoFalhar = useCallback(() => setSemImagem(true), []);
    const prints = (passos ?? []).map((p) => enderecoDoPrint(p.print));
    const endereco = semImagem ? null : prints[passo - 1] ?? prints.find(Boolean) ?? null;
    const contagem = passos?.length ? t('ajuda.passos', { count: passos.length }) : null;
    const comTela = prints.length > 1 && prints.every(Boolean);

    let tela = null;
    if (endereco) tela = <MolduraDoCelular src={endereco} alt="" marcacao={null} aoFalhar={aoFalhar} />;
    else if (passos || falhou) tela = <IconeEmRelevo nome={iconeDoArtigo(modulo, entrada.id)} tamanho={76} />;

    return (
        <Link to={para} className={styles.comece}>
            <div className={styles.comeceTexto}>
                <span className={styles.comeceRotulo}>{t('ajuda.comeceTitulo')}</span>
                <span className={styles.comeceTitulo}>{entrada.titulo}</span>
                {entrada.resumo && <span className={styles.comeceResumo}>{entrada.resumo}</span>}
                {/* O espaço da contagem fica guardado enquanto o artigo carrega. */}
                {!falhou && (
                    <span className={styles.comecePassos}>
                        {contagem ? (comTela ? t('ajuda.passosComTela', { passos: contagem }) : contagem) : '\u00a0'}
                    </span>
                )}
                <span className={styles.comeceAbrir}>{t('ajuda.abrirArtigo')}<ChevronRight size={18} aria-hidden="true" className="seta" /></span>
            </div>
            <div className={styles.comeceTela} data-tela={endereco ? 'print' : 'icone'} aria-hidden="true">{tela}</div>
        </Link>
    );
}
