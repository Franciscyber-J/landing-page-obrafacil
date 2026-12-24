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

// A claridade (0 preto, 1 branco) da primeira e da última linha do print, para a hora e os ícones ficarem escuros sobre a faixa clara e
// claros sobre a escura. Sem permissão para ler a imagem (outro endereço sem CORS), null: fica como nas telas claras do app.
export async function claridadeDasPontas(endereco) {
    if (typeof document === 'undefined') return null;
    try {
        const imagem = new Image();
        imagem.crossOrigin = 'anonymous';
        imagem.src = endereco;
        await imagem.decode();
        const lado = 8;
        const quadro = document.createElement('canvas');
        quadro.width = lado;
        quadro.height = 2;
        const pincel = quadro.getContext('2d', { willReadFrequently: true });
        pincel.drawImage(imagem, 0, 0, imagem.naturalWidth, 1, 0, 0, lado, 1);
        pincel.drawImage(imagem, 0, imagem.naturalHeight - 1, imagem.naturalWidth, 1, 0, 1, lado, 1);
        const { data } = pincel.getImageData(0, 0, lado, 2);
        const linear = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
        const linha = (n) => {
            let soma = 0;
            for (let x = 0; x < lado; x++) {
                const p = (n * lado + x) * 4;
                soma += 0.2126 * linear(data[p]) + 0.7152 * linear(data[p + 1]) + 0.0722 * linear(data[p + 2]);
            }
            return soma / lado;
        };
        return { topo: linha(0), base: linha(1) };
    } catch {
        return null;
    }
}
