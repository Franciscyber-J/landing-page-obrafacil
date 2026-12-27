// O conteúdo da página da IA (src/components/ia): as cenas da conversa, os momentos do dia, os passos, as IAs e as
// perguntas. Os textos ficam em "ia.*"; cada afirmação e de onde ela vem: docs/PAGINA_DA_IA.md. Módulo puro, sem React.

// Conversa da abertura. tela: a do app em que o resultado aparece. alvo: onde ele está na tela, em % da largura e da
// altura dela (o contorno laranja e o fio que sai da conversa); medido por ferramentas/telas/telas_da_ia.py.
export const CENAS = [
    { id: 'diario', tela: 'ia_diario', alvo: { x: 4.1, y: 60.9, l: 91.9, a: 23.8 } },
    { id: 'contas', tela: 'ia_contas', alvo: { x: 5.1, y: 71.5, l: 89.8, a: 4.7 } },
    { id: 'cronograma', tela: 'ia_cronograma', alvo: { x: 5.1, y: 76.8, l: 89.8, a: 5.9 } },
];

export const MOMENTOS = ['cedo', 'canteiro', 'loja', 'fim', 'noite'];

export const PASSOS = [
    { id: 'copiar', tela: 'ia_ligar' },
    { id: 'permitir', tela: 'ia_permitir' },
    { id: 'pronto', tela: 'ia_ligada' },
];

// O artigo da Central de cada IA (ids em ARTIGOS_DO_SITE).
export const IAS = [
    { id: 'claude', artigo: 'ia-conectar-claude' },
    { id: 'chatgpt', artigo: 'ia-conectar-chatgpt' },
    { id: 'gemini', artigo: 'ia-conectar-gemini' },
    { id: 'outra', artigo: 'ia-conectar-outras' },
];

// As chaves como nascem no app (functions-ia/src/chavesDaIa.ts).
export const CHAVES = {
    ligadas: ['obras', 'financeiro', 'rdo', 'cronograma', 'ocorrencias', 'relatorios'],
    desligadas: ['lancar', 'almoxarifado', 'equipe', 'fotos', 'convidar', 'apagar', 'conta'],
};

// O controle: cada afirmação com a tela do app que a prova.
export const PROVAS = [
    { id: 'chaves', tela: 'ia_chaves' },
    { id: 'registro', tela: 'ia_registro' },
    { id: 'desligar', tela: 'ia_conectada' },
    { id: 'convidados', tela: 'ia_convidados' },
];
export const PONTOS_DA_VOZ = ['fotos', 'chave', 'internet'];
export const PERGUNTAS_DA_IA = ['pagar', 'plano', 've', 'treino', 'erro', 'equipe', 'internet'];

// O que a empresa de cada IA diz sobre o uso das conversas para treino (pergunta "treino").
export const PRIVACIDADE_DAS_IAS = [
    { id: 'claude', endereco: 'https://www.anthropic.com/news/updates-to-our-consumer-terms' },
    { id: 'chatgpt', endereco: 'https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance' },
];
