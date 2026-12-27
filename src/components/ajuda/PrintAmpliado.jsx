// A tela inteira do passo, no celular desenhado e com a marcação animada, por cima da página.
// <dialog>: Esc, foco preso e foco devolvido são do navegador.
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import MolduraDoCelular from './MolduraDoCelular.jsx';
import styles from './Ajuda.module.css';

export default function PrintAmpliado({ endereco, marcacao, alt, aoFechar }) {
    const { t } = useTranslation();
    const janela = useRef(null);
    useEffect(() => {
        // Sem fechar na saída: o elemento sai da página junto, e o close() avisaria aoFechar de novo.
        if (!janela.current.open) janela.current.showModal();
    }, []);
    // O toque fora do celular fecha.
    const fecharFora = (e) => { if (!e.target.closest('figure')) aoFechar(); };
    return (
        <dialog ref={janela} className={styles.ampliado} aria-label={alt} onClick={fecharFora} onClose={aoFechar}>
            <button type="button" className={styles.ampliadoFechar} aria-label={t('ajuda.fecharPrint')} onClick={aoFechar}>
                <X size={22} aria-hidden="true" />
            </button>
            <MolduraDoCelular src={endereco} alt={alt} marcacao={marcacao} />
        </dialog>
    );
}
