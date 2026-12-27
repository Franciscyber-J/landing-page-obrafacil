// O conteúdo da página da IA (src/components/ia): as cenas da conversa, os momentos do dia, os passos, as IAs e as
// perguntas. Os textos ficam em "ia.*"; cada afirmação e de onde ela vem: docs/PAGINA_DA_IA.md. Módulo puro, sem React.

// Conversa da abertura. tela: a do app em que o resultado aparece. alvo: onde ele está na tela, em % da largura e da
// altura dela (o contorno laranja e o fio que sai da conversa); redondo: contorno em círculo.
export const CENAS = [
    { id: 'diario', tela: 'ia_diario', alvo: { x: 3.4, y: 59.4, l: 93.2, a: 17.9 } },
    { id: 'contas', tela: 'financeiro', alvo: { x: 3.4, y: 44.8, l: 93.2, a: 12.2 } },
    { id: 'cronograma', tela: 'etapas', alvo: { x: 6, y: 25.6, l: 18.6, a: 8.58, redondo: true } },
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

export const PONTOS_DO_CONTROLE = ['chaves', 'registro', 'desligar', 'dinheiro', 'equipe'];
export const PONTOS_DA_VOZ = ['fotos', 'chave', 'internet'];
export const PERGUNTAS_DA_IA = ['pagar', 'plano', 've', 'treino', 'erro', 'equipe', 'internet'];

// O que a empresa de cada IA diz sobre o uso das conversas para treino (pergunta "treino").
export const PRIVACIDADE_DAS_IAS = [
    { id: 'claude', endereco: 'https://www.anthropic.com/news/updates-to-our-consumer-terms' },
    { id: 'chatgpt', endereco: 'https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance' },
];
