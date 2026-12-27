// Faixa curta da página inicial que leva à página da IA. Só no idioma que já tem a página (rotas.ia).
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { caminhoIa } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import styles from './Ia.module.css';

export default function FaixaDaIa() {
    const { t } = useTranslation();
    const caminho = caminhoIa(useIdioma());
    if (!caminho) return null;
    const cena = (campo) => t(`ia.demo.cenas.diario.${campo}`);
    return (
        <section className="secao" aria-labelledby="faixa-ia-titulo">
            <div className={`container ${styles.faixa}`}>
                <div className={styles.faixaTexto}>
                    <h2 id="faixa-ia-titulo" className="secao-titulo">{t('ia.faixa.titulo')}</h2>
                    <p className={styles.apoio}>{t('ia.faixa.texto')}</p>
                    <Link to={caminho} className="acao">{t('ia.faixa.acao')}</Link>
                </div>
                <figure className={styles.faixaConversa}>
                    <p className={styles.pedido}><span className="somente-leitor">{t('ia.demo.voce')}: </span>{cena('pedido')}</p>
                    <div className={styles.dita}>
                        <p className={styles.quem}>{t('ia.demo.ia')}</p>
                        <p>{cena('resposta')}</p>
                    </div>
                    <figcaption className={styles.legenda}>{t('ia.faixa.legenda')}</figcaption>
                </figure>
            </div>
        </section>
    );
}
