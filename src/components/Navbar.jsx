// Barra do topo: a pílula do cabeçalho do app, nos mesmos limites do conteúdo, com o logotipo do tema, os links, o idioma, o
// tema e as ações. O menu do celular e o de idiomas abrem embaixo dela (no celular, o de idiomas é a folha de baixo do app):
// um de cada vez; Esc, tocar fora ou escolher fecha, e o foco volta para o botão.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IDIOMAS, caminhoAjuda, caminhoIa, caminhoInicio, caminhoModelos, idioma } from '../i18n/idiomas.js';
import { useIdioma, useTrocarIdioma } from '../i18n/RotaDoIdioma.jsx';
import { login } from '../links.js';
import { publico } from '../publico.js';
import styles from './Navbar.module.css';
import { useLinkComecar } from '../useNavegador.js';

const TAMANHOS = { lg: [28, 20], md: [24, 17], sm: [20, 14] };

// Bandeiras servidas pelo próprio site (public/bandeiras, geradas no build a partir do
// pacote flag-icons): nada de CDN de terceiros.
export function Bandeira({ pais, size = 'md' }) {
    const [largura, altura] = TAMANHOS[size] ?? TAMANHOS.md;
    return (
        <img
            src={publico(`bandeiras/${pais.toLowerCase()}.svg`)}
            alt=""
            width={largura}
            height={altura}
            className={styles.bandeira}
            style={{ width: largura, height: altura }}
        />
    );
}

function temaAtual() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'escuro' : 'claro';
}

// O tema fica no atributo data-theme da página (posto por public/tema.js antes de ela aparecer). A página pronta
// do build não sabe o tema de quem abre: o primeiro desenho usa "claro" e logo se ajusta (o ícone do botão não
// depende disso: os dois ícones estão na página e o CSS mostra o do tema certo desde o início).
function assinarTema(aviso) {
    const observador = new MutationObserver(aviso);
    observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observador.disconnect();
}

function useTema() {
    const tema = useSyncExternalStore(assinarTema, temaAtual, () => 'claro');
    const trocar = () => {
        const novo = temaAtual() === 'escuro' ? 'claro' : 'escuro';
        document.documentElement.setAttribute('data-theme', novo === 'escuro' ? 'dark' : 'light');
        try {
            window.localStorage.setItem('obrafacil:tema', novo);
        } catch {
            // sem permissão para guardar: vale só nesta visita
        }
    };
    return [tema, trocar];
}

// Lua no tema claro (passar para o escuro) e sol no escuro: escolhidos pelo CSS.
function IconeTema() {
    return (
        <>
            <Moon size={20} aria-hidden="true" className="no-claro" />
            <Sun size={20} aria-hidden="true" className="no-escuro" />
        </>
    );
}

// O logotipo do tema: o azul-marinho no claro, o azul claro no escuro (o CSS mostra o do tema, sem script).
export function Logotipo({ preguicoso = false }) {
    const comum = { alt: '', height: 95, width: 420, decoding: 'async', loading: preguicoso ? 'lazy' : undefined };
    return (
        <>
            <img {...comum} className="no-claro" src={publico('logo-obrafacil.webp')} />
            <img {...comum} className="no-escuro" src={publico('logo-obrafacil-escuro.webp')} />
        </>
    );
}

function ListaDeIdiomas({ codigo, aoEscolher, aoFechar }) {
    const { t } = useTranslation();
    const lista = useRef(null);
    // A lista rola por dentro (29 idiomas): ao abrir, o idioma atual aparece já à vista, no meio da lista. Só a lista rola
    // (scrollIntoView rolaria também a página).
    useEffect(() => {
        const marcado = lista.current.querySelector('[aria-current="true"]');
        if (marcado) lista.current.scrollTop = marcado.offsetTop - (lista.current.clientHeight - marcado.offsetHeight) / 2;
    }, []);
    return (
        <div id="lista-idiomas" className={`${styles.janela} ${styles.idiomas}`} role="dialog" aria-label={t('nav.chooseLanguage')}>
            <p className={styles.tituloDaJanela}>
                {t('nav.chooseLanguage')}
                <button type="button" className={styles.icone} onClick={aoFechar} aria-label={t('popup.fechar')}><X size={20} aria-hidden="true" /></button>
            </p>
            <ul ref={lista}>
                {IDIOMAS.map((i) => (
                    <li key={i.codigo}>
                        <button type="button" lang={i.codigo} aria-current={i.codigo === codigo ? 'true' : undefined} onClick={() => aoEscolher(i.codigo)}>
                            <Bandeira pais={i.pais} size="md" />
                            <span>{i.nome}</span>
                            {i.codigo === codigo && <Check size={17} aria-hidden="true" />}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Navbar() {
    const { t } = useTranslation();
    const codigo = useIdioma();
    const comecar = useLinkComecar(codigo);
    const trocarIdioma = useTrocarIdioma();
    const [tema, trocarTema] = useTema();
    const [aberto, setAberto] = useState(null); // null, 'menu' ou 'idiomas'
    const barra = useRef(null);
    const dono = useRef(null);
    const inicio = caminhoInicio(codigo);
    const atual = idioma(codigo) ?? IDIOMAS[0];

    const abrir = (qual) => (e) => {
        dono.current = e.currentTarget;
        setAberto((a) => (a === qual ? null : qual));
    };
    const fechar = (voltar) => {
        setAberto(null);
        if (voltar) dono.current?.focus();
    };
    const escolherIdioma = (novo) => {
        fechar(false);
        if (novo !== codigo) trocarIdioma(novo);
    };

    useEffect(() => {
        if (!aberto) return undefined;
        const fora = (e) => { if (!barra.current?.contains(e.target)) setAberto(null); };
        const tecla = (e) => {
            if (e.key !== 'Escape') return;
            setAberto(null);
            dono.current?.focus();
        };
        document.addEventListener('mousedown', fora);
        document.addEventListener('keydown', tecla);
        return () => {
            document.removeEventListener('mousedown', fora);
            document.removeEventListener('keydown', tecla);
        };
    }, [aberto]);

    const links = [
        { para: caminhoInicio(codigo, 'recursos'), texto: t('nav.recursos') },
        // Só no idioma que já tem a página da IA.
        ...(caminhoIa(codigo) ? [{ para: caminhoIa(codigo), texto: t('ia.menu') }] : []),
        { para: caminhoInicio(codigo, 'precos'), texto: t('nav.precos') },
        { para: caminhoModelos(codigo), texto: t('modelos.nav') },
        { para: caminhoAjuda(codigo), texto: t('nav.ajuda') },
    ];

    return (
        <header ref={barra} className={styles.topo}>
            <div className={styles.barra}>
                <Link
                    to={inicio}
                    className={styles.logo}
                    aria-label={t('nav.inicio')}
                    onClick={(e) => {
                        if (window.location.pathname === inicio && !window.location.hash) {
                            e.preventDefault();
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                    }}
                >
                    <Logotipo />
                </Link>
                <nav className={styles.links} aria-label={t('nav.navegacao')}>
                    {links.map((l) => <Link key={l.texto} to={l.para}>{l.texto}</Link>)}
                </nav>
                <button
                    type="button"
                    className={`${styles.pilula} ${styles.idiomaBotao}`}
                    onClick={abrir('idiomas')}
                    aria-expanded={aberto === 'idiomas'}
                    aria-controls="lista-idiomas"
                    aria-label={`${t('nav.chooseLanguage')}: ${atual.nome}`}
                >
                    <Bandeira pais={atual.pais} size="md" />
                    <span>{atual.curto}</span>
                    <ChevronDown size={15} aria-hidden="true" />
                </button>
                <button type="button" className={`${styles.icone} ${styles.temaBotao}`} onClick={trocarTema} aria-label={t('nav.themeToggle')}>
                    <IconeTema />
                </button>
                <a href={login(codigo)} className={`${styles.pilula} ${styles.entrar}`}>{t('nav.login')}</a>
                <a {...comecar} className="acao">{t('nav.comecar')}</a>
                <button
                    type="button"
                    className={`${styles.icone} ${styles.menuBotao}`}
                    onClick={abrir('menu')}
                    aria-label={t('nav.menu')}
                    aria-expanded={aberto === 'menu'}
                    aria-controls="menu-celular"
                >
                    {aberto === 'menu' ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
                </button>
            </div>

            {aberto === 'menu' && (
                <div id="menu-celular" className={`${styles.janela} ${styles.menu}`}>
                    <nav aria-label={t('nav.navegacao')}>
                        {links.map((l) => <Link key={l.texto} to={l.para} onClick={() => fechar(false)}>{l.texto}</Link>)}
                        <a href={login(codigo)}>{t('nav.login')}</a>
                    </nav>
                    <div className={styles.par}>
                        <button type="button" className="acao-contorno" onClick={abrir('idiomas')}>
                            <Bandeira pais={atual.pais} size="md" />
                            <span>{atual.nome}</span>
                        </button>
                        <button type="button" className="acao-contorno" onClick={trocarTema}>
                            <IconeTema />
                            {tema === 'escuro' ? t('nav.lightMode') : t('nav.darkMode')}
                        </button>
                    </div>
                    <a {...comecar} className="acao">{t('nav.comecar')}</a>
                </div>
            )}
            {aberto === 'idiomas' && <ListaDeIdiomas codigo={codigo} aoEscolher={escolherIdioma} aoFechar={() => fechar(true)} />}
        </header>
    );
}
