// Página "não encontrada" (404) que o servidor entrega em qualquer endereço que não existe (ErrorDocument 404 do
// .htaccess de cada pasta de idioma, gerado no build: ferramentas/paginas/servidor.mjs). Sem React e sem navegador:
// os testes (naoEncontrado.test.js) rodam no Node.
//
// A página pronta dela (404/<idioma>.html) é desenhada pelo build num endereço fixo (/pt-br/404) e o servidor a
// entrega no endereço pedido (/pt-br/qualquer-coisa). Para a hidratação sair igual, o site desenha a página
// "não encontrada" sempre que o endereço aberto é o mesmo em que o servidor a entregou (dados iniciais
// { naoEncontrado: { codigo, caminho } }; o caminho é o do navegador, gravado em src/main.jsx).
//
// Depois de abrir, o site confere se o endereço é de uma página que o servidor ainda não conhece:
//   - endereço com outra grafia (palavra de outro idioma, NFD...): vai para o endereço certo;
//   - artigo ou assunto da Central publicado depois do último build, ou pedido pelo id ou pelo nome antigo:
//     a Central (índice do idioma) diz o endereço certo; se for este mesmo, a página aparece aqui.
// O Google recebe o 404 (o que ele precisa); a pessoa chega ao que procurava.

import { analisarCaminho, caminhoDoAntigo } from './i18n/idiomas.js';
import { idiomaDoConteudo } from './ajuda/idiomas.js';
import { acharModulo, criarRotas } from './ajuda/enderecos.js';
import { artigoRetirado } from './ajuda/antigos.js';

// O mesmo caminho pode chegar com %E5, com %e5 ou com as letras cruas, e em NFD: compara pedaço por pedaço, como texto.
function pedacos(caminho) {
    return String(caminho ?? '').split('/').map((parte) => {
        try {
            return decodeURIComponent(parte).normalize('NFC');
        } catch {
            return parte;
        }
    });
}

export function mesmoCaminho(a, b) {
    const x = pedacos(a);
    const y = pedacos(b);
    return x.length === y.length && x.every((p, i) => p === y[i]);
}

// Idioma da página "não encontrada" que o servidor entregou neste endereço, ou null (não é ela, ou é outro endereço:
// a pessoa já navegou dentro do site).
export function idiomaDoNaoEncontrado(dados, pathname) {
    const n = dados?.naoEncontrado;
    if (!n || typeof n.codigo !== 'string' || typeof n.caminho !== 'string') return null;
    return mesmoCaminho(n.caminho, pathname) ? n.codigo : null;
}

// Endereço certo de um endereço da Central que o servidor não conhecia, pelo índice publicado do idioma:
// artigo pelo slug, pelo id ou retirado do idioma (vai ao início da Central, como em AjudaArtigo); assunto pelo nome
// no idioma, pelo id, pelo nome antigo ou pelo nome em outro idioma (acharModulo). null = não existe.
export function enderecoNaCentral({ indice, lido }) {
    if (!indice || lido?.tipo !== 'pagina') return null;
    const rotas = criarRotas(lido.codigo);
    const idioma = idiomaDoConteudo(lido.codigo);
    if (lido.pagina === 'artigo') {
        const entrada = indice.artigos.find((a) => a.slug === lido.slug) ?? indice.artigos.find((a) => a.id === lido.slug);
        if (entrada) return rotas.artigo(entrada.slug);
        return artigoRetirado(idioma, lido.slug) ? rotas.inicio : null;
    }
    if (lido.pagina === 'assunto') {
        const modulo = acharModulo(indice.modulos, lido.modulo, idioma);
        return modulo ? rotas.assunto(modulo) : null;
    }
    return null;
}

// O que fazer, logo depois de abrir a página "não encontrada", sem consultar nada: ir para outro endereço
// ({ ir: caminho }), procurar na Central ({ central: idioma dos artigos }) ou ficar (null).
//   idiomaPreferido: o idioma da pessoa (endereço antigo sem idioma, como no site).
export function primeiroPasso(pathname, idiomaPreferido) {
    const lido = analisarCaminho(pathname);
    if (lido.tipo === 'antigo') return { ir: caminhoDoAntigo(lido, lido.codigo ?? idiomaPreferido) };
    if (lido.tipo !== 'pagina') return null;
    if (lido.canonico) return { ir: lido.canonico };
    if (lido.pagina === 'artigo' || lido.pagina === 'assunto') return { central: idiomaDoConteudo(lido.codigo), lido };
    return null;
}
