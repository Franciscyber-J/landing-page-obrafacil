// Papéis na obra: o gestor (quem criou a obra no app) convida e decide o que cada um vê e faz. A figura é a mesma nos
// quatro, neutra; o botão (ou a figura) abre uma janela com o aparelho e a tela de verdade daquele papel. A janela é um
// <dialog>: Esc, foco preso e foco devolvido são do navegador.
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Smartphone, X } from 'lucide-react';
import { idDaSecao } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import { PAPEIS } from '../../inicio.js';
import Aparelhos from '../aparelho/Aparelho.jsx';
import { Desenho } from '../maquete/Maquete.jsx';
import styles from './Inicio.module.css';

export default function Equipe() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const janela = useRef(null);
    const [aberto, setAberto] = useState(null);

    // O aparelho só é desenhado com a janela aberta: as telas dos papéis não pesam para quem não abre.
    const abrir = (papel) => {
        setAberto(papel);
        janela.current?.showModal();
    };
    const fecharFora = (e) => { if (e.target === janela.current) janela.current.close(); };
    const nome = (id) => t(`equipe.papeis.${id}.nome`);

    return (
        <section id={idDaSecao(codigo, 'equipe')} className="secao" aria-labelledby="equipe-titulo">
            <div className="container">
                <div className="secao-cabeca">
                    <h2 id="equipe-titulo" className="secao-titulo">{t('equipe.titulo')}</h2>
                    <p className="secao-texto">{t('equipe.texto')}</p>
                </div>
                <ul className={styles.papeis}>
                    {PAPEIS.map((papel, i) => (
                        <li key={papel.id} className={styles.papel}>
                            <div className={styles.figura} onClick={() => abrir(papel)} aria-hidden="true"><Desenho nome={`g${i}`} /></div>
                            <div className={styles.textoDoPapel}>
                                <div className={styles.nomeDoPapel}>
                                    <h3>{nome(papel.id)}</h3>
                                    <button
                                        type="button"
                                        className={styles.verTela}
                                        onClick={() => abrir(papel)}
                                        aria-haspopup="dialog"
                                        aria-label={t('equipe.verTela', { papel: nome(papel.id) })}
                                    >
                                        <Smartphone size={22} strokeWidth={1.9} aria-hidden="true" />
                                    </button>
                                </div>
                                <p className={styles.texto}>{t(`equipe.papeis.${papel.id}.desc`)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <dialog ref={janela} className={styles.janela} aria-labelledby="papel-titulo" onClick={fecharFora} onClose={() => setAberto(null)}>
                {aberto && (
                    <>
                        <div className={styles.cabecaDaJanela}>
                            <div>
                                <h2 id="papel-titulo">{nome(aberto.id)}</h2>
                                <p>{t(`equipe.papeis.${aberto.id}.desc`)}</p>
                            </div>
                            <button type="button" className={styles.redondo} onClick={() => janela.current.close()} aria-label={t('popup.fechar')}>
                                <X size={22} strokeWidth={1.9} aria-hidden="true" />
                            </button>
                        </div>
                        <div className={styles.aparelhosDaJanela}>
                            <Aparelhos codigo={codigo} celular={aberto.tela} notebook={aberto.larga} alt={t('equipe.verTela', { papel: nome(aberto.id) })} />
                        </div>
                    </>
                )}
            </dialog>
        </section>
    );
}
