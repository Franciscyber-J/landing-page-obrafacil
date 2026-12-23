// O que o app faz. A maquete abre a seção (as camadas do prédio se separam e somem com a rolagem) e, daí em diante, quem
// manda é a tela inteira do app: cada recurso com o celular e, no computador, o notebook (src/inicio.js), e uma maquete
// pequena que gira com a rolagem.
import { useTranslation } from 'react-i18next';
import { idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { RECURSOS } from '../../inicio.js';
import { comDestaque } from '../../texto.jsx';
import Aparelhos from '../aparelho/Aparelho.jsx';
import { MaqueteViva } from '../maquete/Maquete.jsx';
import styles from './Inicio.module.css';

export default function Recursos() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    return (
        <section id={idDaSecao(codigo, 'recursos')} className="secao" aria-labelledby="recursos-titulo">
            <div className="container">
                <div className={styles.abreRecursos}>
                    <h2 id="recursos-titulo" className="secao-titulo">{comDestaque(t('recursos.titulo'))}</h2>
                    <MaqueteViva espera nome="camadas" className={styles.maqueteDosRecursos} />
                </div>
                {RECURSOS.filter((r) => r.tela).map(({ id, tela, larga, alt, vinheta }, i) => (
                    <article key={id} id={`parte-${id}`} className={styles.passo}>
                        <div className={styles.cabecaDoPasso}>
                            <MaqueteViva nome={vinheta} className={styles.vinheta} />
                            <h3>{t(`recursos.itens.${id}.titulo`)}</h3>
                            <p className={styles.texto}>{t(`recursos.itens.${id}.texto`)}</p>
                        </div>
                        <Aparelhos codigo={codigo} celular={tela} notebook={larga} alt={t(alt)} />
                        {i === 0 && <p className={`${styles.legenda} ${styles.legendaDaTela}`}>{t('hero.legendaTela')}</p>}
                    </article>
                ))}
                <ul className={styles.mais}>
                    {RECURSOS.filter((r) => !r.tela).map(({ id }) => (
                        <li key={id}>
                            <h3>{t(`recursos.itens.${id}.titulo`)}</h3>
                            <p className={styles.texto}>{t(`recursos.itens.${id}.texto`)}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
