// Quanto de uma parte da página está à vista: conta sobre o que cabe na tela (src/useAVista.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parteAVista } from './useAVista.js';

test('parte à vista: menor que a tela, mais alta que ela e sem tamanho', () => {
    assert.equal(parteAVista({ altura: 400, visivel: 200, tela: 800 }), 0.5);
    assert.equal(parteAVista({ altura: 1600, visivel: 800, tela: 800 }), 1);
    assert.equal(parteAVista({ altura: 0, visivel: 0, tela: 800 }), 0);
});
