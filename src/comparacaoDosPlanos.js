// Comparação dos planos (seção de preços): só as linhas em que algum plano difere, e o ajudante que aponta o plano.
// Cada linha é um limite de verdade do app (gestao_obras, lib/utils/plano.dart e functions/src/planoDaConta.ts): a fonte
// de cada uma, com arquivo e linha, está em docs/COMPARACAO_PLANOS.md. Mudou o limite no app, muda aqui, no texto de
// cada idioma (pricing.comparar) e lá. Módulo puro, sem React: usado pela tela e pelo teste.

export const PLANOS = ['gratis', 'obraUnica', 'pro'];

// Espaço de cada plano, em MB: a barra embaixo do número sai desta conta, em escala verdadeira.
export const ESPACO_MB = { gratis: 250, obraUnica: 10 * 1024, pro: 10 * 1024 };

const NAO = { valor: 'nao', tipo: 'nao' };
const SIM = { valor: 'sim', tipo: 'sim' };
// O mesmo conteúdo no Obra Única e no PRO: o Obra Única tem todas as funções do PRO.
const nosPagos = (gratis, pago) => ({ gratis, obraUnica: pago, pro: pago });

// valor e nota são chaves de pricing.comparar; numero é o valor que não se traduz.
export const LINHAS = [
    { id: 'obras', celulas: { gratis: { numero: 1 }, obraUnica: { numero: 1, nota: 'obrasUnica' }, pro: { valor: 'semLimite' } } },
    { id: 'tempo', celulas: nosPagos({ valor: 'tempoGratis', nota: 'tempoGratisNota' }, { valor: 'tempoPago' }) },
    { id: 'pdf', celulas: nosPagos({ valor: 'pdfGratis' }, { valor: 'semLimite' }) },
    { id: 'marca', celulas: nosPagos({ valor: 'marcaGratis' }, { valor: 'marcaPago', nota: 'marcaPagoNota' }) },
    { id: 'espaco', celulas: nosPagos({ valor: 'espacoGratis' }, { valor: 'espacoPago' }) },
    { id: 'convites', celulas: nosPagos({ valor: 'convitesGratis', nota: 'convitesGratisNota' }, { valor: 'semLimite' }) },
    { id: 'checklists', celulas: nosPagos({ valor: 'checklistsGratis', nota: 'checklistsGratisNota' }, { valor: 'semLimite', nota: 'checklistsPagoNota' }) },
    { id: 'contas', celulas: nosPagos(NAO, { valor: 'contasPago', nota: 'contasPagoNota' }) },
    // Só no idioma que tem a página da IA (Comparacao.jsx).
    { id: 'ia', nota: 'iaNota', celulas: nosPagos(NAO, SIM) },
    // Só no idioma que tem a página de trazer a obra de um arquivo. Os números ficam no painel do administrador do app.
    { id: 'trazer', nota: 'trazerNota', celulas: { gratis: { valor: 'trazerGratis' }, obraUnica: { valor: 'trazerUnica' }, pro: { valor: 'trazerPro', nota: 'trazerProNota' } } },
    { id: 'dossie', nota: 'dossieNota', celulas: nosPagos(NAO, SIM) },
    { id: 'zip', celulas: nosPagos(NAO, SIM) },
    { id: 'acesso', nota: 'acessoNota', celulas: nosPagos(NAO, { valor: 'acessoPago', nota: 'acessoPagoNota' }) },
];

/** Os dois planos têm o mesmo nesta linha (o valor e a nota). */
export function iguais(linha, a, b) {
    const [x, y] = [linha.celulas[a], linha.celulas[b]];
    return x.valor === y.valor && x.numero === y.numero && x.nota === y.nota;
}

// ---------- O ajudante ----------
// Três perguntas de duas respostas. Abre com "duas ou mais" e "usar no dia a dia": a primeira sugestão é o PRO (pedido de
// 27/12/2026).
export const PERGUNTAS_DO_AJUDANTE = [
    { id: 'obras', texto: 'p1', respostas: [['uma', 'p1a'], ['varias', 'p1b']] },
    { id: 'momento', texto: 'p2', respostas: [['conhecer', 'p2a'], ['usar', 'p2b']] },
    { id: 'logo', texto: 'p3', respostas: [['nao', 'p3a'], ['sim', 'p3b']] },
];
export const RESPOSTAS_INICIAIS = { obras: 'varias', momento: 'usar', logo: 'nao' };

/** O menor plano que dá conta das respostas, com os motivos (chaves de pricing.comparar, na ordem de leitura). */
export function planoIndicado({ obras, momento, logo }) {
    if (momento === 'conhecer' && logo === 'nao') return { plano: 'gratis', motivos: [obras === 'uma' ? 'rGratis' : 'rGratisVarias'] };
    const plano = obras === 'uma' ? 'obraUnica' : 'pro';
    // Quem só quer conhecer cairia no grátis: o que muda o plano é a logo, e a resposta diz por quê.
    return { plano, motivos: [...(momento === 'conhecer' ? ['rMarca'] : []), obras === 'uma' ? 'rUnica' : 'rPro'] };
}

/** Os dois planos do celular quando o ajudante aponta um: ele e o vizinho (o de baixo; no grátis, o de cima). */
export function parDoPlano(plano) {
    const i = PLANOS.indexOf(plano);
    return i ? { a: PLANOS[i - 1], b: plano } : { a: plano, b: PLANOS[1] };
}

/** Troca um dos lados. Escolher o plano que já está do outro lado troca os dois de lugar. */
export function trocarLado(par, lado, plano) {
    const outro = lado === 'a' ? 'b' : 'a';
    return { [lado]: plano, [outro]: par[outro] === plano ? par[lado] : par[outro] };
}
