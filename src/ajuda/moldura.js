// Moldura de celular desenhada em volta dos prints da Central (decisão do Francis, 11/11/2026).
//
// Os prints novos trazem só a tela do app, sem a barra do sistema (a Apple recusou os prints com a barra do
// Android dentro do app do iPhone, regra 2.3.10). Quem dá a "cara de celular" é o site e o app: corpo do aparelho,
// uma faixa de status desenhada (hora e ícones) e a barra de gestos embaixo. São dois estilos, pelo aparelho de quem
// abre, e nenhum copia um modelo de marca:
//   pilula — recorte da câmera em pílula, no iPhone, no iPad e no Mac;
//   furo   — furo redondo da câmera no centro, no Android e nos outros.
// O app desenha a mesma moldura (gestao_obras, lib/ajuda/widgets/moldura_do_celular.dart): mudou lá, muda aqui.
// Sem React e sem navegador: os testes rodam no Node.

export const ESTILOS_DA_MOLDURA = ['pilula', 'furo'];

// Hora fixa da faixa de status (a mesma dos dois estilos; não é a hora de verdade nem a de nenhuma marca).
export const HORA_DA_MOLDURA = '12:00';

export function estiloDaMoldura(nav = typeof navigator === 'undefined' ? null : navigator) {
    if (!nav) return 'furo';
    const agente = String(nav.userAgent || '');
    if (/android/i.test(agente)) return 'furo';
    return /iphone|ipad|ipod|macintosh/i.test(agente) ? 'pilula' : 'furo';
}

// O que as faixas da hora e da barra de gestos precisam saber de uma linha do print (a primeira ou a última), igual ao app:
//   claridade: de 0 (preto) a 1 (branco), para a hora e os ícones ficarem escuros sobre a faixa clara e claros sobre a escura;
//   fundo: as cores do fundo, da esquerda para a direita, quando a linha é uma tela do app. A faixa fica lisa como o fundo, e uma palavra
//          cortada pela rolagem não vira risco. Null numa foto ou desenho: a faixa continua a própria imagem.
// `linha` é uma lista de [vermelho, verde, azul], de 0 a 255.
export function pontaDaLinha(linha) {
    if (!linha.length) return { claridade: 1, fundo: null };
    const linear = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const luz = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    const doMeio = (cores) => [...cores].sort((a, b) => luz(a) - luz(b))[Math.floor(cores.length / 2)];
    const longe = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    const meio = doMeio(linha);
    const perto = linha.filter((c) => longe(c, meio) <= 20).length;
    const neutra = Math.max(...meio) - Math.min(...meio) <= 20;
    if (!neutra || perto * 2 < linha.length) return { claridade: linha.reduce((soma, c) => soma + luz(c), 0) / linha.length, fundo: null };
    const passo = Math.ceil(linha.length / 8);
    const fundo = [];
    for (let i = 0; i < linha.length; i += passo) {
        const c = doMeio(linha.slice(i, i + passo));
        fundo.push(longe(c, meio) <= 30 ? c : meio);
    }
    return { claridade: luz(meio), fundo };
}

// A primeira e a última linha do print. Sem permissão para ler a imagem (outro endereço sem CORS), null: fica como nas telas claras.
export async function pontasDoPrint(endereco) {
    if (typeof document === 'undefined') return null;
    try {
        const imagem = new Image();
        imagem.crossOrigin = 'anonymous';
        imagem.src = endereco;
        await imagem.decode();
        const lado = 64;
        const quadro = document.createElement('canvas');
        quadro.width = lado;
        quadro.height = 2;
        const pincel = quadro.getContext('2d', { willReadFrequently: true });
        pincel.imageSmoothingEnabled = false;
        pincel.drawImage(imagem, 0, 0, imagem.naturalWidth, 1, 0, 0, lado, 1);
        pincel.drawImage(imagem, 0, imagem.naturalHeight - 1, imagem.naturalWidth, 1, 0, 1, lado, 1);
        const { data } = pincel.getImageData(0, 0, lado, 2);
        const linha = (n) => pontaDaLinha(Array.from({ length: lado }, (_, x) => [...data.slice((n * lado + x) * 4, (n * lado + x) * 4 + 3)]));
        return { topo: linha(0), base: linha(1) };
    } catch {
        return null;
    }
}
