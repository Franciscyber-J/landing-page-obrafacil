// Trazer a obra de um arquivo: nos 29 idiomas, com o endereço, os textos e os dados da planilha no lugar, e sem promessa que o app não
// cumpre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    CENAS_DA_PLANILHA, DESTINOS, FORMATOS, PASSOS_DE_TRAZER, PERGUNTAS_DE_TRAZER, PLANOS_DE_TRAZER, cenaDoIdioma, leituraDaCena, medirTrazer,
} from './trazer.js';
import { linkComecar } from './comecar.js';
import { curvaPelosPontos } from './movimento.js';
import { CODIGOS, IDIOMAS, analisarCaminho, cadeia, caminhoTrazer } from './i18n/idiomas.js';
import { TELAS_DA_IA } from './telas.js';

const ler = (caminho) => JSON.parse(fs.readFileSync(new URL(caminho, import.meta.url), 'utf8'));
const textos = (codigo) => ler(`./i18n/textos/${codigo}.json`);
const demonstracao = (codigo) => ler(`./demonstracao/${codigo}.json`);
const pegar = (objeto, chave) => chave.split('.').reduce((o, k) => o?.[k], objeto);
const texto = (codigo, chave) => cadeia(codigo).map((c) => pegar(textos(c), chave)).find((v) => v !== undefined);

test('endereço: a página existe em todos os idiomas, e a palavra de outro idioma leva à do idioma', () => {
    for (const { codigo, prefixo } of IDIOMAS) {
        assert.ok(caminhoTrazer(codigo), codigo);
        assert.deepEqual(analisarCaminho(caminhoTrazer(codigo)), { tipo: 'pagina', codigo, pagina: 'trazer', canonico: null });
        const lido = analisarCaminho(`/${prefixo}/importar-planilha-de-obra`);
        assert.deepEqual([lido.pagina, lido.canonico], ['trazer', codigo === 'pt-BR' ? null : caminhoTrazer(codigo)]);
    }
    assert.equal(analisarCaminho('/PT-BR/importar-planilha-de-obra').canonico, '/pt-br/importar-planilha-de-obra');
});

test('cada idioma-base tem todos os textos da página', () => {
    for (const { codigo } of IDIOMAS.filter((i) => !i.base)) {
        const { trazer } = textos(codigo);
        const iguais = (objeto, ids) => assert.deepEqual(Object.keys(objeto).sort(), [...ids].sort(), codigo);
        iguais(trazer.passos, PASSOS_DE_TRAZER);
        iguais(trazer.pagina.formatos.itens, FORMATOS.map((f) => f.id));
        iguais(trazer.pagina.destinos.itens, DESTINOS);
        iguais(trazer.pagina.planos.itens, PLANOS_DE_TRAZER);
        iguais(trazer.pagina.faq.itens, PERGUNTAS_DE_TRAZER);
        iguais(trazer.planilha.cenas, CENAS_DA_PLANILHA.map((c) => c.id));
    }
    for (const { tela } of CENAS_DA_PLANILHA) assert.ok(TELAS_DA_IA.includes(tela), tela);
});

const CELULAS = CENAS_DA_PLANILHA.flatMap((c) => c.linhas).flatMap((l) => l?.celulas ?? []).filter(Boolean);

test('as células: palavra no texto do idioma, dado na obra de demonstração do idioma, com as telas todas do mesmo dia', () => {
    const palavras = [...new Set(CELULAS.filter((c) => !c.startsWith('=')))].sort();
    assert.deepEqual(Object.keys(textos('pt-BR').trazer.planilha.celulas).sort(), palavras);
    for (const codigo of CODIGOS) {
        for (const palavra of palavras) assert.ok(texto(codigo, `trazer.planilha.celulas.${palavra}`), `${codigo} ${palavra}`);
        const { planilha } = demonstracao(codigo);
        for (const celula of CELULAS.filter((c) => c.startsWith('='))) assert.equal(typeof pegar(planilha, celula.slice(1)), 'string', `${codigo} ${celula}`);
    }
});

test('título e descrição cabem no Google', () => {
    for (const codigo of CODIGOS) {
        assert.ok(texto(codigo, 'trazer.metaTitulo').length <= 60, `${codigo}: título`);
        assert.ok(texto(codigo, 'trazer.metaDescricao').length <= 155, `${codigo}: descrição`);
    }
});

// Decisão do Francis (27/12/2026, 21h06): nada que prometa o que não foi medido (tudo, sem erro, 100%, um clique, minutos), e nada que
// faça pensar em erro (erro, falha, dúvida, corrigir, problema). O mesmo em cada língua.
const PROIBIDAS = {
    pt: /import(a|ar) tudo|sem erro|100 ?%|um clique|minutos?\b|segundos?\b|na hora certa|não entend|dúvida|corrig|falh|\berros?\b|problema/i,
    en: /imports? everything|error|100 ?%|one[- ]click|\bminutes?\b|\bseconds\b|mistake|\bfix\b|fail|problem|\bdoubt|misread/i,
    es: /importa todo|error|100 ?%|un clic|minutos?\b|segundos\b|dudas?\b|correg|corrig|fall[ao]|problema|no entiend/i,
    fr: /importe tout|erreur|100 ?%|un clic|minutes?\b|secondes\b|corrig|échou|problème|doute/i,
    de: /importiert alles|fehler|100 ?%|ein(em)? klick|minuten?\b|sekunden?\b|korrigier|problem|zweifel/i,
    it: /importa tutto|error[ei]|100 ?%|un clic|minut[oi]\b|corregg|problem|dubbi/i,
    nl: /importeert alles|fout|100 ?%|één klik|minuten?\b|seconden?\b|corrig|probleem|twijfel/i,
    pl: /importuje wszystko|błęd|błąd|100 ?%|jednym kliknięciem|minut|sekund|popraw|problem|wątpliw/i,
    cs: /importuje vše|chyb[aěouy]\b|100 ?%|jedním kliknutím|minut|sekund|oprav|problém|pochyb/i,
    ro: /importă tot\b|eroare|erori|greșe|100 ?%|un clic|minut|secund|corect|problem|îndoial/i,
    hu: /mindent importál|hib[aá]|100 ?%|egy kattintás|perc|másodperc|javít|problém|kétség/i,
    el: /εισάγει τα πάντα|λάθο?ς|σφάλμα|100 ?%|ένα κλικ|λεπτ[όά]\b|δευτερόλεπτ|διορθ|πρόβλημα|αμφιβολ/i,
    tr: /her şeyi içe aktarır|hata|yüzde yüz|%100|tek tık|dakika|saniye|düzelt|sorun\b|şüphe/i,
    ru: /импортирует всё|ошиб|100 ?%|один клик|минут|секунд|исправ|проблем|сомнен/i,
    uk: /імпортує все|помил|100 ?%|один клік|хвилин|секунд|виправ|проблем|сумнів/i,
    ar: /خطأ|أخطاء|100 ?%|نقرة واحدة|دقائق|دقيقة|ثوان|تصحيح|مشكلة|شك\b/,
    he: /שגיא|טעו|100 ?%|קליק אחד|בלחיצה אחת|דקות|שניות|לתקן|תיקון|בעיה|ספק\b/,
    hi: /गलती|त्रुटि|100 ?%|एक क्लिक|मिनट|सेकंड|सुधार|दिक्कत|शक\b/,
    th: /ผิดพลาด|ข้อผิด|100 ?%|คลิกเดียว|นาที|วินาที|ปัญหา|สงสัย/,
    id: /mengimpor semuanya|kesalahan|\berror|100 ?%|satu klik|menit|detik\b|perbaiki|masalah|ragu/i,
    vi: /nhập tất cả mọi thứ|lỗi|sai sót|100 ?%|một cú nhấp|phút|giây|sửa lỗi|vấn đề|nghi ngờ/i,
    ja: /エラー|間違|ミス|誤り|100 ?%|ワンクリック|[0-9０-９]分|秒で|修正|問題|疑/,
    ko: /오류|실수|틀리|100 ?%|클릭 한 번|[0-9]분|초 만에|수정|문제|의심/,
    zh: /錯誤|出錯|100 ?%|一鍵|分鐘|秒|修正|(?<!常見)問題|疑問/,
};
test('o texto não promete demais nem fala de erro, em nenhum idioma', () => {
    for (const codigo of CODIGOS) {
        const { trazer } = textos(codigo);
        const regra = PROIBIDAS[codigo.slice(0, 2)];
        assert.ok(regra, codigo);
        const varrer = (o, chave) => (typeof o === 'string' ? assert.doesNotMatch(o, regra, `${codigo} ${chave}`) : Object.entries(o).forEach(([k, v]) => varrer(v, `${chave}.${k}`)));
        varrer(trazer, 'trazer');
    }
});

test('a planilha: as contas fecham em cada idioma e as linhas cabem na altura da tela', () => {
    // As mesmas casas em todos os valores do idioma: sem os separadores, a conta é a mesma.
    const valor = (v) => Number(v.replace(/\D/g, ''));
    for (const codigo of CODIGOS) {
        const { dia, planilha: p } = demonstracao(codigo);
        assert.equal(dia, demonstracao('pt-BR').dia, `${codigo}: as telas são de dias diferentes`);
        assert.equal(p.etapas.reduce((soma, e) => soma + valor(e.valor), 0), valor(p.contrato), codigo);
        assert.equal(valor(p.contas[0].valor) + valor(p.contas[1].valor), valor(p.aPagar), codigo);
        assert.equal(valor(p.recebido) - valor(p.pago) - valor(p.aPagar) + valor(p.contas[2].valor), valor(p.sobra), codigo);
        CENAS_DA_PLANILHA.forEach((_, n) => {
            const { base, passo, linhas, nome } = cenaDoIdioma(codigo, n);
            assert.ok(base + (linhas.length - 1) * passo < 1.02, codigo);
            assert.ok(nome.x >= 0 && nome.x + nome.l <= 100 && nome.y > 0 && nome.y + nome.a < 60, codigo);
        });
    }
});

test('a leitura: uma linha de cada vez, sempre para baixo, e mais curta no mesmo desenho', () => {
    for (const cena of CENAS_DA_PLANILHA.map((_, n) => cenaDoIdioma('pt-BR', n))) {
        const { total, pontos, chegadas } = leituraDaCena(cena);
        assert.ok(total > 3500 && total < 5500, `${cena.id}: ${total}`);
        assert.ok(pontos.every((p, i) => !i || (p.em > pontos[i - 1].em && p.y > pontos[i - 1].y)));
        assert.deepEqual([pontos[0].y, pontos.at(-1).y, pontos.at(-1).em], [0, 1, total]);
        assert.ok(chegadas.every((c, i) => !i || c.em - chegadas[i - 1].em >= 500), 'dá tempo de ver cada uma');
        assert.equal(Math.round(leituraDaCena(cena, 0.7).total), Math.round(total * 0.7));
    }
});

test('a curva da leitura passa por todas as linhas na hora delas, sem voltar atrás e sem mudar de velocidade de repente', () => {
    for (const { pontos, total } of CENAS_DA_PLANILHA.map((_, n) => leituraDaCena(cenaDoIdioma('pt-BR', n)))) {
        const curva = curvaPelosPontos(pontos, 400);
        assert.deepEqual([curva[0].y, curva.at(-1).y, curva.at(-1).em], [0, 1, total]);
        for (const p of pontos) assert.ok(Math.min(...curva.map((c) => (Math.abs(c.em - p.em) <= total / 400 ? Math.abs(c.y - p.y) : 1))) < 0.004);
        const passos = curva.slice(1).map((c, i) => c.y - curva[i].y);
        assert.ok(passos.every((v) => v >= -1e-9));
        const maior = Math.max(...passos);
        assert.ok(passos.every((v, i) => !i || Math.abs(v - passos[i - 1]) < maior * 0.12), 'sem tranco');
    }
});

test('o clique conta à parte, com o mesmo destino', () => {
    const link = linkComecar('pt-BR', { userAgent: 'Android' });
    assert.deepEqual(medirTrazer(link, 'trazer'), { href: link.href, 'data-conversao': 'trazer_loja_android' });
});
