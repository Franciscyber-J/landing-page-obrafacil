// Os dados da obra de demonstração do idioma (src/demonstracao/<idioma>.json, gerados por ferramentas/telas/demonstracao.mjs) entram junto
// com os textos dele, na chave "demonstracao": a planilha e a conversa da IA dizem os nomes, as datas e os valores da tela ao lado.
export const comDemonstracao = (textos, dados) => (dados ? { ...textos, demonstracao: dados } : textos);
