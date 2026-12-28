// Um passo do artigo (2.1.0; opção 2B do Francis, 27/12/2026): a parte da tela onde se toca, grande, e depois o número, o
// título e o texto; na tela larga, lado a lado. O link que fecha o passo vira o cartão "Veja também".
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { printDoPasso } from '../../ajuda/dados.js';
import { lerTexto, separarVejaTambem } from '../../ajuda/texto.js';
import IconeDaAjuda from './IconeDaAjuda.jsx';
import LinhaDoArtigo from './LinhaDoArtigo.jsx';
import RecorteDoPrint from './RecorteDoPrint.jsx';
import TextoDoPasso from './TextoDoPasso.jsx';
import styles from './Ajuda.module.css';

// artigoDe(id): { entrada, modulo, para } do artigo citado, ou null se ele não existe neste idioma.
export default function PassoDoArtigo({ passo, numero, artigoDe, aoAmpliar }) {
    const { t } = useTranslation();
    const [falhou, setFalhou] = useState(false);
    const aoFalhar = useCallback(() => setFalhou(true), []);
    const print = falhou ? null : printDoPasso(passo);
    const { texto, links, continuaNoCartao } = useMemo(
        () => separarVejaTambem(lerTexto(passo.texto), (id) => Boolean(artigoDe(id))),
        [passo.texto, artigoDe],
    );
    const cartoes = links.map((l) => ({ ...l, destino: artigoDe(l.id) })).filter((l) => l.destino);
    // O que continua a frase fica logo embaixo dela; na tela larga, os outros descem para o pé do cartão.
    const doTexto = continuaNoCartao ? cartoes.slice(0, 1) : [];
    const doPe = cartoes.slice(doTexto.length);
    const vejaTambem = (lista, noPe) => lista.length > 0 && (
        <div className={styles.vejaTambem} data-pe={noPe ? 'sim' : 'nao'}>
            {lista.map((c, i) => (
                <LinhaDoArtigo key={i} para={c.destino.para} titulo={c.texto} modulo={c.destino.modulo} id={c.id} rotulo={t('ajuda.vejaTambem')} />
            ))}
        </div>
    );
    const alt = t('ajuda.printAlt', { n: numero, titulo: passo.titulo });
    const ampliar = () => aoAmpliar({ ...print, alt });

    return (
        <li id={`passo-${numero}`} className={styles.passo}>
            <div className={styles.passoCorpo}>
                <div className={styles.passoCabeca}>
                    <span className={styles.numero} aria-hidden="true">{numero}</span>
                    <h2 className={styles.passoTitulo}>
                        <span className={styles.somenteLeitor}>{t('ajuda.passoNumero', { n: numero })}: </span>
                        {passo.titulo}
                    </h2>
                    {print && (
                        <button type="button" className={styles.ampliar} onClick={ampliar} title={t('ajuda.ampliarPrint')} aria-label={`${t('ajuda.ampliarPrint')}: ${passo.titulo}`}>
                            <IconeDaAjuda nome="expandir" size={20} />
                        </button>
                    )}
                </div>
                <TextoDoPasso
                    blocos={texto}
                    enderecoDoArtigo={(id) => artigoDe(id)?.para ?? null}
                    classeParagrafo={styles.passoParagrafo}
                    classeLista={styles.passoLista}
                />
                {vejaTambem(doTexto, false)}
                {vejaTambem(doPe, true)}
            </div>
            {print && <RecorteDoPrint src={print.endereco} alt={alt} marcacao={print.marcacao} aoAmpliar={ampliar} aoFalhar={aoFalhar} />}
        </li>
    );
}
