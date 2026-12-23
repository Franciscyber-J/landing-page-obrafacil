// Última chamada da página inicial: o terreno vazio que vira a obra pronta enquanto a maquete gira, o cadastro e o atendimento (WhatsApp,
// conversa com o Max ou os dois, pelo país: useContato).
import { useTranslation } from 'react-i18next';
import { useContato } from '../atendimento/useContato.js';
import { comDestaque } from '../../texto.jsx';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { useLinkComecar } from '../../useNavegador.js';
import { MaqueteViva } from '../maquete/Maquete.jsx';
import styles from './Inicio.module.css';

export default function Chamada() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const comecar = useLinkComecar(codigo);
    const contato = useContato('chamada');

    return (
        <section className="secao" aria-labelledby="chamada-titulo">
            <div className={`container ${styles.chamada}`}>
                <MaqueteViva nome="fim" className={styles.lote} />
                <div className={styles.convite}>
                    <h2 id="chamada-titulo" className="secao-titulo">{comDestaque(t('chamada.titulo'))}</h2>
                    <p className={styles.texto}>{t('chamada.texto')}</p>
                    <a {...comecar} className="acao">{t('chamada.acao')}</a>
                    {contato.grupo === 'so_whatsapp' && (
                        <a href={contato.linkWhatsApp(t('whatsapp.message'))} target="_blank" rel="noopener noreferrer" className="elo">
                            {t('chamada.duvida')}
                        </a>
                    )}
                    {contato.conversa && (
                        <button type="button" onClick={contato.abrir} aria-haspopup="dialog" className="elo">
                            {t('atendimento.chamadaDuvida')}
                        </button>
                    )}
                    {contato.grupo === 'os_dois' && (
                        <a href={contato.linkWhatsApp(t('whatsapp.message'))} target="_blank" rel="noopener noreferrer" className="elo">
                            {t('chamada.whatsapp')}
                        </a>
                    )}
                </div>
            </div>
        </section>
    );
}
