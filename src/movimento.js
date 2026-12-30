// Movimento do site. Regra única: tudo que se mexe passa por COM_MOVIMENTO (a maquete, o carrossel dos planos) ou pelo CSS
// de src/index.css, que para as transições. Quem pede "menos movimento" no sistema vê o site parado e completo.
// Nada começa escondido à espera de uma animação: sem JavaScript a página é a mesma. O que conta uma história começa quando a
// pessoa chega nele e para fora da tela (src/useAVista.js). Só transform e opacity.
export const COM_MOVIMENTO = '(prefers-reduced-motion: no-preference)';

// O amortecimento do que anda com a rolagem, em ms (o mesmo da maquete, components/maquete/cena.js): tira o tranco da roda do mouse e do
// dedo. passa: quanto passou desde o último quadro.
export const AMORTECE = 80;
export const amortecer = (atual, alvo, passa) => (Math.abs(alvo - atual) < 0.0005 ? alvo : atual + (alvo - atual) * (1 - Math.exp(-passa / AMORTECE)));

// Uma curva suave que passa por todos os pontos [{ em, y }] sem voltar atrás nem passar do ponto (cúbica monótona, Fritsch-Carlson),
// parada nas duas pontas. Devolve `partes` + 1 pontos na mesma forma: ligados por retas, o olho vê um movimento só, sem quina.
export function curvaPelosPontos(pontos, partes = 90) {
    const n = pontos.length - 1;
    const reta = pontos.slice(1).map((p, i) => (p.y - pontos[i].y) / (p.em - pontos[i].em));
    const inclina = pontos.map((_, i) => {
        if (i === 0 || i === n || reta[i - 1] * reta[i] <= 0) return 0;
        const [a, b] = [pontos[i].em - pontos[i - 1].em, pontos[i + 1].em - pontos[i].em];
        return (3 * (a + b)) / ((2 * b + a) / reta[i - 1] + (b + 2 * a) / reta[i]);
    });
    const [inicio, fim] = [pontos[0].em, pontos[n].em];
    let i = 0;
    return Array.from({ length: partes + 1 }, (_, k) => {
        if (k === partes) return { ...pontos[n] };
        const em = inicio + ((fim - inicio) * k) / partes;
        while (em > pontos[i + 1].em) i += 1;
        const h = pontos[i + 1].em - pontos[i].em;
        const s = (em - pontos[i].em) / h;
        const y = pontos[i].y * (1 + 2 * s) * (1 - s) ** 2 + h * inclina[i] * s * (1 - s) ** 2
            + pontos[i + 1].y * s * s * (3 - 2 * s) + h * inclina[i + 1] * s * s * (s - 1);
        return { em, y };
    });
}

// Sai devagar, corre e chega devagar: de 0 a 1, e o caminho de volta (em que hora ela passa por uma parte do caminho).
export const sairEChegar = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
export const horaDaParte = (y) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
