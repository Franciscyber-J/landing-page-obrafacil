// Testes da página /black (Black Friday prorrogada): o endereço sem idioma, para onde cada aparelho vai e a página fora
// do Google e do sitemap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, destinoAutomatico } from './campanhas.js';
import { aparelho } from './comecar.js';
import { CAMPANHAS, IDIOMAS, analisarCaminho, caminhoCampanha } from './i18n/idiomas.js';
import { alternativosDaPagina, caminhoDaPagina, indexavel } from './seo/paginas.js';

const IPHONE = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 400.0.0', maxTouchPoints: 5 };
const IPAD = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', maxTouchPoints: 5 };
const ANDROID = { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/129 Mobile Safari/537.36 Instagram 400.0.0', maxTouchPoints: 5 };
const WINDOWS = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/129 Safari/537.36', maxTouchPoints: 0 };

test('/black: destinos de cada aparelho', () => {
    assert.equal(BLACK.ios, 'https://apps.apple.com/redeem?ctx=offercodes&id=6760675010&code=BLACK50');
    assert.equal(BLACK.android, 'https://play.google.com/store/apps/details?id=com.expertbr.obrafacil');
    // PRO mensal no app web (o cadastro abre a assinatura do mensal; a Stripe aceita o código na página de pagamento).
    assert.equal(BLACK.computador, 'https://obrafacilapp.expertbr.com/cadastro?checkout=true&idioma=pt-BR');
    assert.equal(BLACK.codigoStripe, 'BLACKFRIDAY50');
    assert.equal(destinoAutomatico(aparelho(IPHONE)), BLACK.ios);
    assert.equal(destinoAutomatico(aparelho(IPAD)), BLACK.ios);
    assert.equal(destinoAutomatico(aparelho(ANDROID)), BLACK.android);
    // Computador e aparelho não reconhecido ficam na página (com as três opções e o código para colar).
    assert.equal(destinoAutomatico(aparelho(WINDOWS)), null);
    assert.equal(destinoAutomatico('outro'), null);
});

test('/black: endereço sem idioma, sempre em pt-BR (não vai para o idioma do navegador)', () => {
    assert.deepEqual(CAMPANHAS, { black: 'pt-BR' });
    assert.equal(caminhoCampanha('black'), '/black');
    assert.throws(() => caminhoCampanha('outra'));
    const esperado = { tipo: 'pagina', codigo: 'pt-BR', pagina: 'campanha', campanha: 'black', canonico: null };
    assert.deepEqual(analisarCaminho('/black'), esperado);
    assert.deepEqual(analisarCaminho('/black/'), esperado);
    assert.deepEqual(analisarCaminho('/BLACK'), { ...esperado, canonico: '/black' });
    assert.equal(analisarCaminho('/black/outra').tipo, 'desconhecido');
    assert.equal(analisarCaminho('/pt-br/black').pagina, 'nao-encontrado');
});

test('/black: fora do Google e do sitemap, só no pt-BR', () => {
    const pagina = { tipo: 'campanha', codigo: 'pt-BR', campanha: 'black' };
    assert.equal(indexavel(pagina), false);
    assert.equal(caminhoDaPagina(pagina), '/black');
    for (const { codigo } of IDIOMAS) if (codigo !== 'pt-BR') assert.equal(caminhoDaPagina(pagina, codigo), null, codigo);
    assert.deepEqual(alternativosDaPagina(pagina), [{ hreflang: 'pt-BR', href: 'https://appobrafacil.expertbr.com/black' }]);
});
