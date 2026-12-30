// Ritmo das conferências que abrem o site no ar. Em 30/12/2026 a conferência de todas as páginas de uma vez (6 pedidos ao mesmo
// tempo, 7.930 páginas) fez a Hostinger limitar o site por uma hora: os visitantes viam uma verificação antes de entrar. Desde
// então: um pedido por vez, com intervalo, só uma amostra, e parada no primeiro sinal de limite. O pacote inteiro é conferido pelo
// tamanho de cada arquivo na área de arquivos da Hostinger, sem abrir o site (docs/site/PUBLICAR_SITE_NOVO.md).
export const INTERVALO = 1500;
export const AMOSTRA = 120;

// Uma vez por chamada, com pelo menos `intervalo` entre o começo de uma e o da outra, mesmo com chamadas ao mesmo tempo.
export function criarRitmo(intervalo = INTERVALO, { agora = Date.now, esperar = (ms) => new Promise((ok) => { setTimeout(ok, ms); }) } = {}) {
    let fila = Promise.resolve();
    let ultima = -Infinity;
    return () => {
        fila = fila.then(async () => {
            const falta = ultima + intervalo - agora();
            if (falta > 0) await esperar(falta);
            ultima = agora();
        });
        return fila;
    };
}

// Até `maximo` itens espalhados pela lista inteira (os `sempre` entram primeiro), na ordem da lista.
export function amostra(lista, maximo = AMOSTRA, sempre = () => false) {
    if (lista.length <= maximo) return [...lista];
    const escolhidos = new Set();
    lista.forEach((item, i) => { if (escolhidos.size < maximo && sempre(item)) escolhidos.add(i); });
    const resto = lista.map((_, i) => i).filter((i) => !escolhidos.has(i));
    const vagas = maximo - escolhidos.size;
    for (let n = 0; n < vagas; n++) escolhidos.add(resto[Math.floor((n * resto.length) / vagas)]);
    return [...escolhidos].sort((a, b) => a - b).map((i) => lista[i]);
}

// A Hostinger está limitando o site: resposta de excesso ou de bloqueio, ou a página de verificação no lugar da nossa.
export function eLimite(status, texto = '') {
    if (status === 429 || status === 403) return true;
    return !/<link rel="canonical"/.test(texto) && /captcha|verify you are human|verifying your browser|checking your browser/i.test(texto.slice(0, 20000));
}
