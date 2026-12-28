// Perguntas frequentes: as dúvidas que seguram a decisão (preço do cliente, internet, dados, cancelamento).
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { caminhoAjuda, idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { useContato } from '../atendimento/useContato.js';
import { perguntasDaInicial } from '../../inicio.js';
import styles from './Inicio.module.css';

export default function Perguntas() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const contato = useContato('perguntas');

    return (
        <section id={idDaSecao(codigo, 'faq')} className="secao" aria-labelledby="faq-titulo">
            <div className={`container ${styles.perguntas}`}>
                <div className={styles.ajuda}>
                    <h2 id="faq-titulo" className="secao-titulo">{t('faq.title')}</h2>
                    <p className={styles.texto}>{t('faq.mais')}</p>
                    <Link to={caminhoAjuda(codigo)} className="acao-contorno">{t('faq.verAjuda')}</Link>
                    {contato.whatsapp && (
                        <a href={contato.linkWhatsApp(t('whatsapp.message'))} target="_blank" rel="noopener noreferrer" className="elo">
                            {t('chamada.whatsapp')}
                        </a>
                    )}
                    {contato.conversa && (
                        <button type="button" onClick={contato.abrir} aria-haspopup="dialog" className="elo">
                            {t('atendimento.conversar')}
                        </button>
                    )}
                </div>

                <div className={styles.lista}>
                    {perguntasDaInicial(t, codigo).map(({ id, p, r }) => (
                        <details key={id}>
                            <summary>
                                <span>{p}</span>
                                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M3 10h14" />
                                    <path className={styles.maisDoSinal} d="M10 3v14" />
                                </svg>
                            </summary>
                            <p>{r}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
