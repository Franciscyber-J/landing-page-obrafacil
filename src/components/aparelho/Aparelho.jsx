// Os aparelhos com as telas de verdade do app, no idioma e no tema da página: o celular inteiro e o notebook.
// Quem abre no iPhone vê o recorte em pílula; no Android, o furo; no computador, o notebook com o celular na frente.
// O primeiro desenho não depende do navegador: tudo é decidido no CSS (largura da tela e <html data-moldura>).
import { ALTURA_LARGA, ALTURA_DA_TELA, COM_CAPA, LARGURA_LARGA, LARGURA_DA_TELA, enderecoDaTela } from '../../telas.js';
import styles from './Aparelho.module.css';

const TEMAS = [['claro', 'no-claro'], ['escuro', 'no-escuro']];

function Tela({ codigo, nome, alt, largura, altura }) {
    return TEMAS.map(([tema, classe]) => (
        <img
            key={tema}
            className={classe}
            src={enderecoDaTela(codigo, nome, tema)}
            alt={alt}
            width={largura}
            height={altura}
            loading="lazy"
            decoding="async"
        />
    ));
}

// Sinal, wi-fi e bateria: um desenho para a pílula e outro para o furo.
function Icones() {
    return (
        <span>
            <svg className={styles.icIphone} viewBox="0 0 68 12" fill="currentColor">
                <rect y="7.5" width="3" height="4.5" rx=".9" />
                <rect x="4.7" y="5.2" width="3" height="6.8" rx=".9" />
                <rect x="9.4" y="2.7" width="3" height="9.3" rx=".9" />
                <rect x="14.1" width="3" height="12" rx=".9" />
                <path d="M31 2.4c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.4 10.4 0 0 0 31 .6a10.4 10.4 0 0 0-7.4 3.1l1.2 1.2A8.8 8.8 0 0 1 31 2.4Zm0 3.7c1.4 0 2.7.5 3.7 1.4l1.2-1.2A7 7 0 0 0 31 4.4a7 7 0 0 0-4.9 1.9l1.2 1.2c1-.9 2.3-1.4 3.7-1.4Zm2.3 2.9L31 11.5 28.7 9a3.3 3.3 0 0 1 4.6 0Z" />
                <rect x="44.6" y=".6" width="20" height="10.8" rx="3.3" fill="none" stroke="currentColor" strokeOpacity=".45" />
                <rect x="46.2" y="2.2" width="16.8" height="7.6" rx="1.9" />
                <path d="M66 4.2c.9.3 1.5 1 1.5 1.8S66.9 7.5 66 7.8Z" fillOpacity=".5" />
            </svg>
            <svg className={styles.icAndroid} viewBox="0 0 56 14" fill="currentColor">
                <path d="M9 12.7 0 3.7a12.7 12.7 0 0 1 18 0Z" />
                <path d="M36 .6v12.1H23.9Z" />
                <rect x="42" y="3" width="11.5" height="8" rx="2.4" />
                <rect x="54.2" y="5.2" width="1.5" height="3.6" rx=".7" />
            </svg>
        </span>
    );
}

// A moldura do celular em volta do que estiver na tela (as imagens, uma ou mais).
function Moldura({ capa, children }) {
    return (
        <div className={capa ? `${styles.celular} ${styles.capa}` : styles.celular}>
            <div className={styles.corpo}>
                <div className={styles.tela}>
                    {children}
                    <div className={styles.status} aria-hidden="true">
                        <b>12:00</b>
                        <Icones />
                    </div>
                    <i className={styles.camera} />
                    <i className={styles.gestos} />
                </div>
            </div>
        </div>
    );
}

export function Celular({ codigo, tela, alt }) {
    return (
        <Moldura capa={COM_CAPA.includes(tela)}>
            <Tela codigo={codigo} nome={tela} alt={alt} largura={LARGURA_DA_TELA} altura={ALTURA_DA_TELA} />
        </Moldura>
    );
}

// Um celular só com várias telas, uma à vista por vez (a conversa da página da IA). telas: [{ tela, alt }]. As outras
// ficam carregadas por baixo, sem aparecer para o leitor de tela. children: o que vai por cima da tela (o contorno).
export function CelularQueTroca({ codigo, telas, ativa, children }) {
    return (
        <Moldura capa={COM_CAPA.includes(telas[ativa].tela)}>
            {telas.map(({ tela, alt }, n) => (
                <div key={tela} className={styles.folha} data-ativa={n === ativa || undefined}>
                    <Tela codigo={codigo} nome={tela} alt={alt} largura={LARGURA_DA_TELA} altura={ALTURA_DA_TELA} />
                </div>
            ))}
            {children}
        </Moldura>
    );
}

export function Notebook({ codigo, tela, alt }) {
    return (
        <div className={styles.notebook}>
            <div className={styles.tampa}>
                <div><Tela codigo={codigo} nome={tela} alt={alt} largura={LARGURA_LARGA} altura={ALTURA_LARGA} /></div>
            </div>
            <div className={styles.base} />
        </div>
    );
}

export default function Aparelhos({ codigo, celular, notebook, alt }) {
    return (
        <div className={styles.conjunto} data-aparelhos>
            <Notebook codigo={codigo} tela={notebook} alt={alt} />
            <Celular codigo={codigo} tela={celular} alt={alt} />
        </div>
    );
}
