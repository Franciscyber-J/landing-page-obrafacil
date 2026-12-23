// O cliente acompanha a obra pelo portal: o antes (perguntas pelo aplicativo de mensagens do país) e o agora (o Portal do
// Cliente de verdade), com a resposta de cada pergunta na tela: as fotos de hoje e o andamento com as datas. O "antes" é a
// ConversaSimulada: WhatsApp, LINE, KakaoTalk, Zalo, Telegram, Viber, Messenger ou as mensagens de texto do celular,
// conforme o idioma (src/i18n/aplicativoDeMensagens.js).
import { useTranslation } from 'react-i18next';
import { idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { comDestaque } from '../../texto.jsx';
import { Celular } from '../aparelho/Aparelho.jsx';
import ConversaSimulada from './ConversaSimulada.jsx';
import styles from './Inicio.module.css';

// A pergunta da conversa e a tela do Portal que a responde.
const RESPOSTAS = [
    { pergunta: 'cliente.msg1', legenda: 'cliente.fotosDeHoje', tela: 'portal' },
    { pergunta: 'cliente.msg2', legenda: 'cliente.andamento', tela: 'portal_pisos' },
];

export default function Cliente() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const pontos = t('cliente.pontos', { returnObjects: true });

    return (
        <section id={idDaSecao(codigo, 'sobre')} className="secao" aria-labelledby="cliente-titulo">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="cliente-titulo" className="secao-titulo">{comDestaque(t('cliente.titulo'))}</h2>
                    <p className="secao-texto">{t('cliente.texto')}</p>
                </div>
                <div className={styles.comparacao}>
                    <h3 className={styles.legendaAntes}>{t('cliente.antes')}</h3>
                    <h3 className={styles.legendaDepois}>{t('cliente.depois')}</h3>
                    <figure className={styles.conversa}>
                        <ConversaSimulada codigo={codigo} />
                        <p className={styles.legenda}>{t('cliente.conversaAviso')}</p>
                    </figure>
                    {RESPOSTAS.map(({ pergunta, legenda, tela }) => (
                        <figure key={tela} className={styles.resposta}>
                            <Celular codigo={codigo} tela={tela} alt={t(legenda)} />
                            <figcaption>{t(legenda)}<q>{t(pergunta)}</q></figcaption>
                        </figure>
                    ))}
                </div>
                <ul className={styles.pontos}>
                    {Array.isArray(pontos) && pontos.map((ponto) => <li key={ponto}>{ponto}</li>)}
                </ul>
            </div>
        </section>
    );
}
