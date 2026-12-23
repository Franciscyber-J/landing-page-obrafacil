// Depoimentos reais de clientes (publicados com autorização), logo antes dos preços.
import { useTranslation } from 'react-i18next';
import styles from './Inicio.module.css';

const ORDEM = [2, 1, 3, 4, 5];

// Os textos vêm entre aspas no arquivo de idioma; aqui as aspas são as do idioma, pela etiqueta <q>.
function semAspas(texto) {
    return String(texto).trim().replace(/^["“«„「『]+|["”»“」』]+$/g, '');
}

export default function Depoimentos() {
    const { t } = useTranslation();
    const [destaque, ...outros] = ORDEM;
    const fala = (n, classe) => (
        <figure key={n} className={classe}>
            <blockquote><p><q>{semAspas(t(`social.test${n}`))}</q></p></blockquote>
            <figcaption>
                {t(`social.author${n}`)}
                <small>{t(`social.role${n}`)}</small>
            </figcaption>
        </figure>
    );

    return (
        <section className={`secao ${styles.depoimentos}`} aria-labelledby="depoimentos-titulo">
            <div className="container">
                <h2 id="depoimentos-titulo">{t('social.title')}</h2>
                {fala(destaque, styles.destaque)}
                <div className={styles.outros}>{outros.map((n) => fala(n))}</div>
                <p className={styles.legenda}>{t('social.aviso')}</p>
            </div>
        </section>
    );
}
