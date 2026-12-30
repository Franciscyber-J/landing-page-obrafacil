import { publico } from './publico.js';
import { cadeia } from './i18n/idiomas.js';
import { MEDIDAS } from './demonstracao/medidas.js';

// Telas reais do app (2.0.6), em public/telas/<idioma>/<nome>_<claro|escuro>.webp: claras no tema claro da página e
// escuras no escuro. São as telas inteiras do próprio app, desenhadas por ele com a obra de demonstração do idioma
// (gestao_obras, test_visual/site_206, branch das telas do site; LEIAME de lá): nada de print de aparelho.
// Celular: 393 x 852 pontos no dobro do tamanho, com o fundo do app por trás da barra de status e da barra de baixo, que
// a moldura do site desenha por cima. As telas "pc_" são a janela larga do app (1280 x 800), para o notebook.
export const TELAS = ['etapas', 'rdo_dia', 'checklist', 'financeiro', 'folha', 'resumo', 'portal', 'portal_pisos', 'papel_engenheiro', 'papel_equipe'];
export const TELAS_LARGAS = ['pc_etapas', 'pc_novo_rdo', 'pc_checklists', 'pc_financeiro', 'pc_folha', 'pc_resumo', 'pc_engenheiro', 'pc_equipe', 'pc_portal'];
export const TEMAS_DA_TELA = ['claro', 'escuro'];
export const LARGURA_DA_TELA = 786;
export const ALTURA_DA_TELA = 1704;
export const LARGURA_LARGA = 1920;
export const ALTURA_LARGA = 1200;

// Telas com foto escura atrás da barra de status: a hora e os ícones saem em branco.
export const COM_CAPA = ['resumo', 'papel_engenheiro', 'papel_equipe', 'ia_diario', 'ia_cronograma'];

// Idiomas que já têm as telas em public/telas/<idioma>/ (todas as de TELAS). Idioma novo entra aqui quando os prints
// dele forem copiados (docs/CHECKLIST_IDIOMAS_NOVOS.md do gestao_obras, B6); até lá, mostra as telas do primeiro
// idioma da cadeia dele que tiver (a base, o inglês dos EUA e, por fim, o português do Brasil). O teste
// (telas.test.js) confere esta lista com as pastas.
export const IDIOMAS_COM_TELAS = [
    'pt-BR', 'pt-PT', 'en-US', 'en-GB', 'en-AU', 'en-CA', 'es-ES', 'es-MX',
    'fr-FR', 'it-IT', 'de-DE', 'nl-NL', 'pl-PL', 'ro-RO', 'cs-CZ', 'hu-HU', 'el-GR', 'tr-TR', 'ru-KZ', 'uk-UA',
    'ar-SA', 'he-IL', 'hi-IN', 'th-TH', 'id-ID', 'vi-VN', 'ja-JP', 'ko-KR', 'zh-TW',
];

// As telas da página da IA e da planilha que vira obra (mesmo tamanho e mesmos nomes de arquivo das outras). Entram por
// ferramentas/telas/telas_da_ia.py, que grava também o lugar de cada coisa nelas (src/demonstracao/medidas.js): o idioma com medidas é o
// que tem as próprias telas. Enquanto as de um idioma não chegam, aparecem as do pt-BR, só para a prévia: o teste "todo idioma tem as
// próprias telas da IA" fica vermelho e a página não pode ser publicada assim.
export const TELAS_DA_IA = [
    'ia_diario', 'ia_contas', 'ia_cronograma', 'ia_ligar', 'ia_permitir', 'ia_ligada', 'ia_conectada', 'ia_chaves', 'ia_registro',
    'ia_convidados', 'ia_chat',
];
export const IDIOMAS_COM_TELAS_DA_IA = Object.keys(MEDIDAS);

// Telas que ainda não chegaram a todos os idiomas. Para cada uma: os idiomas que já têm o print em
// public/telas/<idioma>/<nome>_<claro|escuro>.webp (mesmo tamanho das outras) e a tela de TELAS que aparece no lugar, com o texto
// alternativo dela, nos idiomas que ainda não têm. Nunca o print de outro idioma: a tela é sempre a do idioma da
// página. Quando o print de um idioma for copiado, basta pôr o idioma na lista (o teste confere o arquivo); quando
// todos os de IDIOMAS_COM_TELAS tiverem, a tela passa para TELAS e sai daqui.
// Exemplo: novaTela: { idiomas: ['pt-BR'], noLugar: { tela: 'etapas', alt: 'hero.telas.cronograma' } }
export const TELAS_NOVAS = {};

export function idiomaDasTelas(codigo) {
    return cadeia(codigo).find((c) => IDIOMAS_COM_TELAS.includes(c)) ?? 'pt-BR';
}

// A tela que a página mostra no idioma, com o texto alternativo: a pedida ou, se for uma tela nova que o idioma das
// telas ainda não tem, a que fica no lugar. Só depende do idioma (igual no build e no navegador).
export function telaDoIdioma(codigo, tela, alt) {
    const nova = TELAS_NOVAS[tela];
    if (!nova || nova.idiomas.includes(idiomaDasTelas(codigo))) return { tela, alt };
    return { ...nova.noLugar };
}

// O idioma de que sai uma tela: o da página; nas da IA, o pt-BR enquanto as do idioma não chegam.
export function idiomaDaTela(codigo, nome) {
    const dele = idiomaDasTelas(codigo);
    return TELAS_DA_IA.includes(nome) && !IDIOMAS_COM_TELAS_DA_IA.includes(dele) ? 'pt-BR' : dele;
}

export function enderecoDaTela(codigo, nome, tema = 'claro') {
    return publico(`telas/${idiomaDaTela(codigo, nome)}/${nome}_${tema}.webp`);
}

// Onde cada coisa está nas telas da IA que o idioma mostra.
export function medidasDasTelas(codigo) {
    return MEDIDAS[idiomaDasTelas(codigo)] ?? MEDIDAS['pt-BR'];
}
