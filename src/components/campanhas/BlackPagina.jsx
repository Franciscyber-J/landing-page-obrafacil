// /black: link do botão dos fluxos "BLACK" do Instagram (Orbit). Black Friday PRORROGADA, sem data para acabar
// (decisão do Francis de 29/11/2026): 50% no 1º mês do PRO mensal, só na primeira assinatura, só no Brasil. Destinos
// e o porquê de cada um em src/campanhas.js.
//
// A página pronta do build (e o navegador sem JavaScript) mostra as três opções: iPhone, Android e computador. Depois
// de abrir, o aparelho é reconhecido (useAparelho: o primeiro desenho é igual ao do build, sem erro de hidratação):
// iPhone, iPad e Android vão sozinhos para a loja; o computador fica na página, com o código para copiar e colar na
// tela de pagamento da Stripe. Aparelho não reconhecido = computador (as três opções continuam na tela).
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Monitor, Smartphone, TabletSmartphone, Tag } from 'lucide-react';
import { BLACK, destinoAutomatico } from '../../campanhas.js';
import { caminhoInicio, caminhoLegal } from '../../i18n/idiomas.js';
import { login } from '../../links.js';
import { publico } from '../../publico.js';
import { comDestaque, comNegrito } from '../../texto.jsx';
import { useAparelho, useMontado } from '../../useNavegador.js';
import useCabecaDaPagina from '../conta/useCabecaDaPagina.js';
import styles from './Black.module.css';

function Opcao({ id, icone: Icone, titulo, texto, reconhecido, rotuloReconhecido, children }) {
    return (
        <section className={`${styles.opcao} ${reconhecido ? styles.reconhecida : ''}`} aria-labelledby={id}>
            {reconhecido && <p className={styles.selo}>{rotuloReconhecido}</p>}
            <h3 id={id} className={styles.opcaoTitulo}>
                <span className={styles.opcaoIcone} aria-hidden="true"><Icone size={22} strokeWidth={2.25} /></span>
                <span>{titulo}</span>
            </h3>
            <p className={styles.opcaoTexto}>{comNegrito(texto)}</p>
            {children}
        </section>
    );
}

// Código da Stripe com o botão de copiar. O botão só aparece com o JavaScript ligado (sem ele não faria nada); o
// código pode ser selecionado de uma vez com um toque (user-select: all) e copiado à mão.
function CodigoParaColar() {
    const { t } = useTranslation();
    const montado = useMontado();
    const codigoRef = useRef(null);
    const [aviso, setAviso] = useState('');

    const selecionar = () => {
        const alvo = codigoRef.current;
        if (!alvo) return;
        const faixa = document.createRange();
        faixa.selectNodeContents(alvo);
        const selecao = window.getSelection();
        selecao?.removeAllRanges();
        selecao?.addRange(faixa);
    };

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(BLACK.codigoStripe);
            setAviso(t('black.computador.copiado'));
        } catch {
            selecionar();
            setAviso(t('black.computador.naoCopiou'));
        }
    };

    return (
        <div className={styles.codigoBloco}>
            <p className={styles.codigoRotulo} id="black-codigo-rotulo">{t('black.computador.codigoRotulo')}</p>
            <div className={styles.codigoLinha}>
                <code ref={codigoRef} className={styles.codigo} aria-labelledby="black-codigo-rotulo">{BLACK.codigoStripe}</code>
                {montado && (
                    <button type="button" className={`acao-contorno ${styles.botao}`} onClick={copiar}>
                        {t('black.computador.copiar')}
                    </button>
                )}
            </div>
            <p className={styles.codigoAviso} role="status" aria-live="polite">{aviso}</p>
        </div>
    );
}

export default function BlackPagina() {
    const { t } = useTranslation();
    const codigo = BLACK.codigo;
    const montado = useMontado();
    const tipo = useAparelho();
    const destino = destinoAutomatico(tipo);

    useCabecaDaPagina({ titulo: t('black.metaTitulo'), descricao: t('black.metaDescricao'), semIndexar: true });

    // Celular e iPad: direto para a loja, sem deixar /black no histórico (o "voltar" leva para onde a pessoa estava).
    useEffect(() => {
        if (destino) window.location.replace(destino);
    }, [destino]);

    // Antes de abrir (build, sem JavaScript) nenhuma opção é marcada: as três ficam iguais.
    const reconhecido = montado ? (tipo === 'ios' || tipo === 'android' ? tipo : 'computador') : null;
    const rotulo = t('black.reconhecido');

    return (
        <main className={styles.pagina}>
            <div className={styles.brilho} aria-hidden="true" />
            <div className={styles.conteudo}>
                <header className={styles.topo}>
                    <Link to={caminhoInicio(codigo)} className={styles.logo} aria-label={t('black.logoAlt')}>
                        <img src={publico('logo-obrafacil.webp')} alt="" width="529" height="120" decoding="async" />
                    </Link>
                </header>

                <section className={styles.cabeca} data-painel aria-labelledby="black-titulo">
                    <p className={styles.sobretitulo}>
                        <Tag size={18} strokeWidth={2.5} aria-hidden="true" />
                        <span>{t('black.sobretitulo')}</span>
                    </p>
                    <h1 id="black-titulo" className={styles.titulo}>{comDestaque(t('black.titulo'))}</h1>
                    <p className={styles.texto}>{comNegrito(t('black.texto'))}</p>
                </section>

                <div className={styles.abrindo} role="status" aria-live="polite">
                    {destino && (
                        <>
                            <strong>{t(`black.abrindo.${tipo}`)}</strong>
                            <span>{t('black.abrindo.seNaoAbrir')}</span>
                        </>
                    )}
                </div>

                <h2 className={styles.escolha}>{t('black.escolha')}</h2>
                <div className={styles.opcoes}>
                    <Opcao
                        id="black-ios" icone={TabletSmartphone} titulo={t('black.ios.titulo')} texto={t('black.ios.texto')}
                        reconhecido={reconhecido === 'ios'} rotuloReconhecido={rotulo}
                    >
                        <a href={BLACK.ios} className={`acao ${styles.botao} ${styles.botaoOpcao}`} data-conversao="loja_ios">
                            {t('black.ios.botao')}
                        </a>
                    </Opcao>
                    <Opcao
                        id="black-android" icone={Smartphone} titulo={t('black.android.titulo')} texto={t('black.android.texto')}
                        reconhecido={reconhecido === 'android'} rotuloReconhecido={rotulo}
                    >
                        <a href={BLACK.android} className={`acao ${styles.botao} ${styles.botaoOpcao}`} data-conversao="loja_android">
                            {t('black.android.botao')}
                        </a>
                    </Opcao>
                    <Opcao
                        id="black-computador" icone={Monitor} titulo={t('black.computador.titulo')} texto={t('black.computador.texto')}
                        reconhecido={reconhecido === 'computador'} rotuloReconhecido={rotulo}
                    >
                        <CodigoParaColar />
                        <a href={BLACK.computador} className={`acao ${styles.botao} ${styles.botaoOpcao}`} data-conversao="assinar_mensal">
                            {t('black.computador.botao')}
                        </a>
                        <p className={styles.jaTemConta}>
                            {comNegrito(t('black.computador.jaTemConta'))}{' '}
                            <a href={login(codigo)}>{t('black.computador.entrar')}</a>
                        </p>
                    </Opcao>
                </div>

                <section className={styles.regras} aria-labelledby="black-regras">
                    <h2 id="black-regras" className={styles.regrasTitulo}>{t('black.regrasTitulo')}</h2>
                    <ul className={styles.lista}>
                        {t('black.regras', { returnObjects: true }).map((regra, i) => <li key={i}>{comNegrito(regra)}</li>)}
                    </ul>
                </section>

                <nav className={styles.rodape} aria-label={t('black.conhecer')}>
                    <Link to={caminhoInicio(codigo)}>{t('black.conhecer')}</Link>
                    <Link to={caminhoLegal(codigo, 'termos')}>{t('footer.terms')}</Link>
                    <Link to={caminhoLegal(codigo, 'privacidade')}>{t('footer.privacy')}</Link>
                </nav>
            </div>
        </main>
    );
}
