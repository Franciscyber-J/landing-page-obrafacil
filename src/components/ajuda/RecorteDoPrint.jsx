// A parte da tela onde se toca, no alto do passo (src/ajuda/recorte.js; a conta está no CSS, .recorte). Parado: a marcação animada
// fica no ampliado (PrintAmpliado.jsx), com a mesma imagem.
import { useCallback, useState } from 'react';
import { PROPORCAO_ESPERADA, recorteDoPrint } from '../../ajuda/recorte.js';
import styles from './Ajuda.module.css';

// aoAmpliar: tocar abre a tela inteira (para o teclado e o leitor de tela, o botão é o do título do passo).
// aoFalhar: a imagem não chegou; o passo fica só com o texto.
export default function RecorteDoPrint({ src, alt, marcacao, aoAmpliar, aoFalhar }) {
    const [proporcao, setProporcao] = useState(PROPORCAO_ESPERADA);
    const aoCarregar = useCallback((img) => {
        if (img.naturalWidth && img.naturalHeight) setProporcao(img.naturalHeight / img.naturalWidth);
    }, []);
    // A imagem que chegou (ou falhou) antes de o React ligar os avisos.
    const refDaImagem = useCallback((img) => {
        if (!img?.complete) return;
        if (img.naturalWidth) aoCarregar(img);
        else if (img.currentSrc) aoFalhar();
    }, [aoCarregar, aoFalhar]);
    const { redondo, variaveis } = recorteDoPrint(marcacao, proporcao);

    return (
        <div className={styles.recorteCaixa}>
            <div className={styles.recorte} style={variaveis} data-marcado={marcacao ? 'sim' : 'nao'} onClick={aoAmpliar}>
                <div className={styles.recorteTela}>
                    <img
                        ref={refDaImagem}
                        src={src}
                        alt={alt}
                        loading="lazy"
                        decoding="async"
                        onLoad={(e) => aoCarregar(e.currentTarget)}
                        onError={aoFalhar}
                    />
                    {marcacao && <span className={styles.recorteAlvo} data-redondo={redondo ? 'sim' : 'nao'} aria-hidden="true" />}
                </div>
            </div>
        </div>
    );
}
