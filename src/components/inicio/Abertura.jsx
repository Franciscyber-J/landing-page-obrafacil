// A abertura: o título, a maquete se montando (só na primeira vista), as ações e os quatro campos que levam às partes da
// página. A maquete é enfeite; sem ela (sem script ou com "menos movimento") fica a imagem do prédio pronto.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { caminhoInicio, caminhoTrazer, idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { WINDOWS, appStore, googlePlay } from '../../links.js';
import { comDestaque } from '../../texto.jsx';
import { useLinkComecar } from '../../useNavegador.js';
import { MaqueteViva } from '../maquete/Maquete.jsx';
import styles from './Inicio.module.css';

const CAMPOS = ['cronograma', 'diario', 'financeiro', 'cliente'];

export default function Abertura() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const comecar = useLinkComecar(codigo);
    return (
        <section className={styles.abertura} aria-labelledby="abertura-titulo">
            <div className={`container ${styles.aberturaGrade}`}>
                <h1 id="abertura-titulo">{comDestaque(t('hero.titulo'))}</h1>
                <MaqueteViva espera nome="abre" className={styles.maqueteDaAbertura} logo />
                <div className={styles.chamadaDaAbertura}>
                    <p className={styles.texto}>{t('hero.subtitulo')}</p>
                    <div className={styles.botoes}>
                        <a {...comecar} className="acao">{t('hero.comecar')}</a>
                        <Link to={caminhoInicio(codigo, 'precos')} className="acao-contorno">{t('hero.verPlanos')}</Link>
                    </div>
                    <p className={styles.legenda}>{t('hero.semCartao')}</p>
                    {caminhoTrazer(codigo) && <a href="#trazer" className="elo">{t('trazer.abertura')}</a>}
                    <div className={styles.baixar}>
                        <span className={styles.legenda}>{t('footer.baixar')}</span>
                        <a href={googlePlay(codigo)} className="elo" data-conversao="loja_android" target="_blank" rel="noopener noreferrer">Google Play</a>
                        <a href={appStore()} className="elo" data-conversao="loja_ios" target="_blank" rel="noopener noreferrer">App Store</a>
                        <a href={WINDOWS} className="elo" data-conversao="windows">Windows</a>
                    </div>
                </div>
            </div>
            <nav className={`container ${styles.campos}`} aria-label={t('hero.camposRotulo')}>
                {CAMPOS.map((id) => (
                    <a key={id} href={id === 'cliente' ? `#${idDaSecao(codigo, 'sobre')}` : `#parte-${id}`}>
                        <b>{t(`hero.campos.${id}.rotulo`)}</b>
                        <span>{t(`hero.campos.${id}.valor`)}</span>
                    </a>
                ))}
            </nav>
        </section>
    );
}
