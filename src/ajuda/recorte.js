// O recorte do print no alto de cada passo (2.1.0; opção 2B do Francis, 27/12/2026): a parte da tela onde se toca, grande e
// legível. É a mesma imagem do ampliado, cortada pelo CSS em volta da marcação que o passo já tem. A conta é a do app
// (GeometriaDoRecorte, gestao_obras, lib/ajuda/widgets/recorte_do_print.dart) e fica no CSS (.recorte, em Ajuda.module.css), com
// as medidas do container: assim a página pronta já sai certa em qualquer largura, sem medir nada no navegador e sem pulo.
// Aqui só o que o CSS não faz: escolher a forma do contorno e virar variáveis.

// Altura sobre largura dos prints de hoje, para guardar o lugar antes de a imagem chegar; depois vale a da imagem.
export const PROPORCAO_ESPERADA = 2272 / 1080;

// Alvo quase quadrado e pequeno (um ícone) ganha um círculo; o resto, um retângulo de cantos redondos (formaDoAlvo, marcacao.js).
// O "pequeno" (até 64 na tela) é contado na largura comum do print no celular.
const LARGURA_COMUM = 380;
const CIRCULO_ATE = 64;

// marcacao: a de lerMarcacao (ou null). Devolve { redondo, variaveis }.
export function recorteDoPrint(marcacao, proporcao = PROPORCAO_ESPERADA) {
    if (!marcacao) return { redondo: false, variaveis: { '--p': proporcao } };
    let { x, y, largura, altura } = marcacao;
    const razao = largura / (altura * proporcao);
    const lado = Math.max(largura, altura * proporcao);
    const redondo = razao > 0.7 && razao < 1.45 && lado * LARGURA_COMUM <= CIRCULO_ATE;
    if (redondo) {
        const l = lado * 1.08;
        const a = l / proporcao;
        x += (largura - l) / 2;
        y += (altura - a) / 2;
        largura = l;
        altura = a;
    }
    return { redondo, variaveis: { '--p': proporcao, '--x': x, '--y': y, '--la': largura, '--al': altura } };
}
