// "Traga o arquivo da obra", na página inicial, logo depois da abertura. Só no idioma com rotas.trazer.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { caminhoTrazer } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { comDestaque } from '../../texto.jsx';
import { medirTrazer } from '../../trazer.js';
import { useLinkComecar } from '../../useNavegador.js';
import Passos from './Passos.jsx';
import PlanilhaViraObra from './PlanilhaViraObra.jsx';
import styles from './Trazer.module.css';

export default function SecaoTrazer() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const comecar = medirTrazer(useLinkComecar(codigo), 'trazer');
    const pagina = caminhoTrazer(codigo);
    if (!pagina) return null;
    return (
        <section id="trazer" className="secao" aria-labelledby="trazer-titulo">
            <div className="container">
                <div className={styles.cabeca}>
                    <h2 id="trazer-titulo" className={styles.titulo}>{comDestaque(t('trazer.titulo'))}</h2>
                    <p>{t('trazer.texto')}</p>
                </div>
                <PlanilhaViraObra codigo={codigo} />
                <Passos />
                <div className={styles.fecho}>
                    <p>{t('trazer.formatosLinha')} <Link to={pagina} className={styles.elo}>{t('trazer.verTudo')}</Link></p>
                    <div>
                        <a {...comecar} className="acao">{t('hero.comecar')}</a>
                        <p className={styles.legenda}>{t('trazer.noGratis')}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
