// Página "não encontrada" (404) do servidor no site (src/naoEncontrado.js): quando o site a desenha (hidratação igual
// ao HTML) e para onde leva quem chegou por um endereço que o site conhece e o servidor não.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enderecoNaCentral, idiomaDoNaoEncontrado, mesmoCaminho, primeiroPasso } from './naoEncontrado.js';
import { analisarCaminho, caminhoArtigo, caminhoAssunto } from './i18n/idiomas.js';

test('mesmo caminho com %XX, letras cruas, maiúsculas no %XX e NFD', () => {
    const cru = caminhoArtigo('ar-SA', 'abrir-chamado');
    assert.ok(mesmoCaminho(cru, encodeURI(cru)));
    assert.ok(mesmoCaminho(encodeURI(cru).toLowerCase(), cru));
    assert.ok(mesmoCaminho('/pt-br/ajuda/café', '/pt-br/ajuda/caf%C3%A9'));
    assert.ok(!mesmoCaminho('/pt-br/ajuda/a', '/pt-br/ajuda/b'));
    assert.ok(!mesmoCaminho('/pt-br/ajuda', '/pt-br/ajuda/'));
});

test('a página "não encontrada" vale só no endereço em que o servidor a entregou', () => {
    const dados = { naoEncontrado: { codigo: 'fr-FR', caminho: '/fr-fr/aide/abrir-chamado' } };
    assert.equal(idiomaDoNaoEncontrado(dados, '/fr-fr/aide/abrir-chamado'), 'fr-FR');
    assert.equal(idiomaDoNaoEncontrado(dados, '/fr-fr/aide'), null);
    assert.equal(idiomaDoNaoEncontrado({ naoEncontrado: { codigo: 'fr-FR' } }, '/fr-fr/x'), null);
    assert.equal(idiomaDoNaoEncontrado(null, '/fr-fr/x'), null);
    assert.equal(idiomaDoNaoEncontrado({ ajuda: {} }, '/fr-fr/x'), null);
});

const MODULO = { id: 'diario-de-obra', nome: 'Journal de chantier', nomes: { 'fr-FR': 'Journal de chantier', 'pt-BR': 'Diário de obra' } };
const INDICE = {
    idioma: 'fr-FR',
    modulos: [MODULO],
    artigos: [{ id: 'abrir-chamado', slug: 'ouvrir-un-ticket', modulo: 'diario-de-obra' }],
};

test('Central: artigo pelo slug, pelo id e retirado do idioma; assunto pelo id e pelo nome em outro idioma', () => {
    const lido = (c) => analisarCaminho(c);
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/ouvrir-un-ticket') }), '/fr-fr/aide/ouvrir-un-ticket');
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/abrir-chamado') }), '/fr-fr/aide/ouvrir-un-ticket');
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/estimativa-cub') }), '/fr-fr/aide');
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/nao-existe') }), null);
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/sujet/diario-de-obra') }), caminhoAssunto('fr-FR', 'journal-de-chantier'));
    assert.equal(enderecoNaCentral({ indice: INDICE, lido: lido('/fr-fr/aide/sujet/diario-de-obra-x') }), null);
    assert.equal(enderecoNaCentral({ indice: null, lido: lido('/fr-fr/aide/abrir-chamado') }), null);
});

test('primeiro passo: outra grafia vai para o endereço certo; Central procura; o resto fica', () => {
    assert.deepEqual(primeiroPasso('/en-us/ajuda', 'pt-BR'), { ir: '/en-us/help' });
    assert.deepEqual(primeiroPasso('/ajuda/criar-rdo', 'es-ES'), { ir: '/es-es/ayuda/criar-rdo' });
    const central = primeiroPasso('/fr-fr/aide/abrir-chamado', 'pt-BR');
    assert.equal(central.central, 'fr-FR');
    assert.equal(central.lido.slug, 'abrir-chamado');
    assert.equal(primeiroPasso('/fr-fr/aide/sujet/x', 'pt-BR').central, 'fr-FR');
    assert.equal(primeiroPasso('/pt-br/nao-existe-xyz', 'pt-BR'), null);
    assert.equal(primeiroPasso('/qualquer-coisa', 'pt-BR'), null);
    assert.equal(primeiroPasso('/zz-zz/x', 'pt-BR'), null);
});
