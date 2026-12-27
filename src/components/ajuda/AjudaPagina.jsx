import { useEffect, useMemo, useState } from 'react';
import { carregarArtigo, conferirIndice, indiceGuardado } from '../../ajuda/dados.js';
import { arrumarAssunto } from '../../ajuda/assunto.js';
import { prepararBusca } from '../../ajuda/busca.js';
import { idiomaDoConteudo } from '../../ajuda/idiomas.js';
import { acharModulo, criarRotas, slugDoModulo } from '../../ajuda/enderecos.js';
import { caminhoAjuda, caminhoArtigo, caminhoAssunto } from '../../i18n/idiomas.js';
import { useRotaEquivalente } from '../../i18n/RotaDoIdioma.jsx';
import AjudaInicio from './AjudaInicio.jsx';
import AjudaAssunto from './AjudaAssunto.jsx';
import AjudaArtigo from './AjudaArtigo.jsx';
import { Carregando, ErroAoCarregar, NadaPublicado } from './Estados.jsx';
import { dadosIniciais } from '../../dadosIniciais.js';
import styles from './Ajuda.module.css';

// Índice e artigo com que a página pronta do build foi desenhada (src/dadosIniciais.js), se forem deste idioma.
function indiceDoBuild(idioma) {
    const indice = dadosIniciais()?.ajuda?.indice;
    return indice && typeof indice === 'object' && indice.idioma === idioma ? indice : null;
}

function artigoDoBuild(entrada, idioma) {
    const doc = dadosIniciais()?.ajuda?.artigo;
    return entrada && doc && doc.id === entrada.id && doc.conteudo?.[idioma] ? doc : null;
}

// Índice do idioma: aparece na hora (o do build, na página pronta; senão o guardado no navegador) e é
// conferido em segundo plano; a tela só muda se a conferência trouxer algo diferente.
function useIndice(idioma) {
    const [tentativa, setTentativa] = useState(0);
    const [estado, setEstado] = useState({ chave: null, tipo: 'carregando', indice: null });
    const chave = `${idioma}:${tentativa}`;
    const guardado = useMemo(() => indiceDoBuild(idioma) ?? indiceGuardado(idioma), [idioma]);

    useEffect(() => {
        let vivo = true;
        // O índice que já está na tela vai junto: com o mesmo hash no cabeçalho do idioma, nada mais é baixado.
        conferirIndice(idioma, (novo) => {
            if (vivo) setEstado(novo ? { chave, tipo: 'pronto', indice: novo } : { chave, tipo: 'vazio', indice: null });
        }, guardado).catch(() => {
            if (vivo) setEstado((e) => (e.chave === chave ? e : { chave, tipo: 'erro', indice: null }));
        });
        return () => { vivo = false; };
    }, [idioma, chave, guardado]);

    let atual;
    if (estado.chave === chave && !(estado.tipo === 'erro' && guardado)) atual = estado;
    else if (guardado) atual = { tipo: 'pronto', indice: guardado };
    else atual = { tipo: 'carregando', indice: null };
    return { ...atual, tentarDeNovo: () => setTentativa((n) => n + 1) };
}

// Artigo inteiro (passos, prints, slugs de todos os idiomas). Baixado de novo só quando o hash muda.
// Na página pronta, o artigo do build aparece na hora; sem internet, ele continua na tela.
function useArtigo(entrada, idioma) {
    const [tentativa, setTentativa] = useState(0);
    const [estado, setEstado] = useState({ chave: null, tipo: 'carregando', doc: null });
    const chave = entrada ? `${entrada.id}:${idioma}:${entrada.hash}:${tentativa}` : null;
    const doBuild = useMemo(() => artigoDoBuild(entrada, idioma), [entrada, idioma]);

    useEffect(() => {
        if (!entrada) return undefined;
        let vivo = true;
        carregarArtigo(entrada, idioma)
            .then((doc) => { if (vivo) setEstado({ chave, tipo: doc ? 'pronto' : 'sumiu', doc }); })
            .catch(() => { if (vivo) setEstado({ chave, tipo: 'erro', doc: null }); });
        return () => { vivo = false; };
    }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps

    let atual;
    if (estado.chave === chave && !(estado.tipo === 'erro' && doBuild)) atual = estado;
    else if (doBuild) atual = { chave, tipo: 'pronto', doc: doBuild };
    else atual = { chave, tipo: 'carregando', doc: null };
    return { ...atual, tentarDeNovo: () => setTentativa((n) => n + 1) };
}

// Endereço desta página da Central em outro idioma do site (menu de idiomas e hreflang).
function useEquivalente(tipo, idioma, moduloAtual, entrada, doc) {
    useRotaEquivalente((codigo) => {
        const conteudo = idiomaDoConteudo(codigo);
        if (tipo === 'assunto' && moduloAtual) {
            return caminhoAssunto(codigo, moduloAtual.nomes ? slugDoModulo(moduloAtual, conteudo) : moduloAtual.id);
        }
        if (tipo === 'artigo' && entrada) {
            if (conteudo === idioma) return caminhoArtigo(codigo, entrada.slug);
            // Com o artigo carregado, o slug do outro idioma; antes disso (ou se o artigo guardado ainda não tem o slug
            // daquele idioma, como num idioma que acabou de entrar), o id, que leva ao slug certo.
            if (doc?.conteudo?.[conteudo]?.slug) return caminhoArtigo(codigo, doc.conteudo[conteudo].slug);
            return caminhoArtigo(codigo, entrada.id);
        }
        return caminhoAjuda(codigo);
    }, [tipo, idioma, moduloAtual, entrada, doc]);
}

// codigo: idioma do site (pt-BR, en-GB...). Os artigos vêm de idiomaDoConteudo(codigo).
export default function AjudaPagina({ codigo, tipo, slug, modulo }) {
    const idioma = idiomaDoConteudo(codigo);
    const rotas = useMemo(() => criarRotas(codigo), [codigo]);
    const estado = useIndice(idioma);
    const indice = estado.indice;

    // O idioma do índice escolhe as palavras vazias da busca (as do idioma em que os artigos estão escritos).
    const preparado = useMemo(() => prepararBusca(indice?.artigos ?? [], indice?.idioma ?? idioma), [indice, idioma]);
    const entrada = useMemo(() => {
        if (tipo !== 'artigo' || !indice) return null;
        return indice.artigos.find((a) => a.slug === slug) ?? indice.artigos.find((a) => a.id === slug) ?? null;
    }, [tipo, indice, slug]);
    const moduloAtual = useMemo(
        () => (tipo === 'assunto' && indice ? acharModulo(indice.modulos, modulo, idioma) : null),
        [tipo, indice, modulo, idioma],
    );
    const doAssunto = useMemo(
        () => (moduloAtual ? indice.artigos.filter((a) => a.modulo === moduloAtual.id) : []),
        [indice, moduloAtual],
    );
    const arrumacao = useMemo(() => arrumarAssunto(moduloAtual, doAssunto), [moduloAtual, doAssunto]);
    // O artigo aberto ou, na página do assunto, o do "Comece por aqui" (a tela e o número de passos vêm dele).
    const artigo = useArtigo(tipo === 'assunto' ? arrumacao.destaque : entrada, idioma);
    useEquivalente(tipo, idioma, moduloAtual, entrada, artigo.tipo === 'pronto' ? artigo.doc : null);

    const comum = { codigo, idioma, indice, preparado, rotas };
    let conteudo;
    if (estado.tipo === 'carregando') conteudo = <Carregando />;
    else if (estado.tipo === 'erro') conteudo = <ErroAoCarregar aoTentarDeNovo={estado.tentarDeNovo} />;
    else if (estado.tipo === 'vazio') conteudo = <NadaPublicado />;
    else if (tipo === 'assunto') conteudo = <AjudaAssunto {...comum} atual={moduloAtual} pedido={modulo} artigos={doAssunto} arrumacao={arrumacao} artigo={artigo} />;
    else if (tipo === 'artigo') conteudo = <AjudaArtigo {...comum} entrada={entrada} slug={slug} artigo={artigo} />;
    else conteudo = <AjudaInicio {...comum} />;

    return <main className={styles.ajuda}>{conteudo}</main>;
}
