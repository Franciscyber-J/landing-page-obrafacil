import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { IDIOMAS } from './src/i18n/registro.js'
import { moduloDasFontes } from './src/fontes/escritas.js'
import { NOME_DA_PARTE } from './src/ajuda/formato.js'

// Central de Ajuda em desenvolvimento, sem tocar no Firestore:
//   1. No gestao_obras, gere os documentos:  node bin/publicar.mjs --saida D:\Projetos\ajuda_saida
//   2. Aqui:  $env:AJUDA_SAIDA = "D:\Projetos\ajuda_saida"; npm run dev
// Opcional: $env:AJUDA_PRINTS = pasta com <idioma>/<id do artigo>/<arquivo> dos prints.
// Só vale para "npm run dev". O build de produção sempre lê o Firestore.
const IDIOMA = /^[a-z]{2}-[A-Z]{2}$/
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ARQUIVO_PRINT = /^[a-z0-9][a-z0-9-]{0,60}\.(png|webp|jpg)$/
const TIPOS = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' }

function ajudaLocal() {
  const saida = process.env.AJUDA_SAIDA ? path.resolve(process.env.AJUDA_SAIDA) : null
  const prints = process.env.AJUDA_PRINTS ? path.resolve(process.env.AJUDA_PRINTS) : null
  return {
    name: 'ajuda-local',
    apply: 'serve',
    config() {
      const define = {}
      if (saida) define['import.meta.env.VITE_AJUDA_LOCAL'] = JSON.stringify('sim')
      if (prints) define['import.meta.env.VITE_AJUDA_PRINTS_LOCAIS'] = JSON.stringify('sim')
      return { define }
    },
    configureServer(server) {
      if (saida) server.config.logger.info(`  Central de Ajuda: lendo ${saida}`)
      server.middlewares.use('/__ajuda', (req, res, next) => {
        const partes = decodeURIComponent((req.url ?? '').split('?')[0]).split('/').filter(Boolean)
        let arquivo = null
        let tipo = 'application/json; charset=utf-8'
        // Formato novo da Central (src/ajuda/formato.js), com as mesmas pastas do Firestore:
        // ajuda_idiomas/<idioma>.json, ajuda_idiomas/<idioma>/partes/indice-<hash>-<n>.json (as partes do índice),
        // partes/indice.json (o índice inteiro, enquanto couber) e ajuda_idiomas/<idioma>/artigos/<id>.json
        const ultimo = (partes[partes.length - 1] ?? '').replace(/\.json$/, '')
        if (saida && partes[0] === 'ajuda_idiomas' && partes.length === 2) {
          if (IDIOMA.test(ultimo)) arquivo = path.join(saida, 'ajuda_idiomas', `${ultimo}.json`)
        } else if (saida && partes[0] === 'ajuda_idiomas' && partes.length === 4 && IDIOMA.test(partes[1])) {
          if (partes[2] === 'partes' && (['indice', 'manifesto'].includes(ultimo) || NOME_DA_PARTE.test(ultimo))) {
            arquivo = path.join(saida, 'ajuda_idiomas', partes[1], 'partes', `${ultimo}.json`)
          } else if (partes[2] === 'artigos' && ID.test(ultimo)) {
            arquivo = path.join(saida, 'ajuda_idiomas', partes[1], 'artigos', `${ultimo}.json`)
          }
        } else if (prints && partes.length === 4 && partes[0] === 'prints') {
          const [, idioma, id, nome] = partes
          if (IDIOMA.test(idioma) && ID.test(id) && ARQUIVO_PRINT.test(nome)) {
            arquivo = path.join(prints, idioma, id, nome)
            tipo = TIPOS[nome.split('.').pop()]
          }
        }
        if (!arquivo) return next()
        if (!fs.existsSync(arquivo)) {
          res.statusCode = 404
          return res.end('{}')
        }
        res.setHeader('Content-Type', tipo)
        fs.createReadStream(arquivo).pipe(res)
      })
    },
  }
}

// Termos e Política em desenvolvimento, sem tocar no Firestore:
//   $env:LEGAL_PASTA = "D:\Projetos\gestao_obras\legal"; npm run dev
// Responde no formato da API REST do Firestore como se nada tivesse sido liberado ainda
// (o site mostra a versão mais nova da pasta). Só vale para "npm run dev".
// Os dois formatos: o documento de cada idioma (formato 2, documentos_legais/<doc>/versoes/<v>/textos/<idioma>, lido
// primeiro pelo site) e o documento da versão com o campo textos (formato antigo das versões 2.0).
const VERSAO = /^\d{1,4}(\.\d{1,4}){0,3}$/
function legalLocal() {
  const pasta = process.env.LEGAL_PASTA ? path.resolve(process.env.LEGAL_PASTA) : null
  const texto = (v) => ({ stringValue: v })
  return {
    name: 'legal-local',
    apply: 'serve',
    config() {
      return pasta ? { define: { 'import.meta.env.VITE_LEGAL_LOCAL': JSON.stringify('sim') } } : {}
    },
    configureServer(server) {
      if (!pasta) return
      server.config.logger.info(`  Termos e Política: lendo ${pasta}`)
      server.middlewares.use('/__legal', (req, res, next) => {
        const partes = decodeURIComponent((req.url ?? '').split('?')[0]).split('/').filter(Boolean)
        const enviar = (status, corpo) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(corpo))
        }
        if (partes[0] !== 'documentos_legais' || !['termos', 'privacidade'].includes(partes[1])) return next()
        const doc = partes[1]
        if (partes.length === 2) return enviar(404, {})
        if (partes.length === 3 && partes[2] === 'versoes') {
          const versoes = fs.existsSync(path.join(pasta, doc)) ? fs.readdirSync(path.join(pasta, doc)).filter((v) => VERSAO.test(v)) : []
          return enviar(200, { documents: versoes.map((v) => ({ name: `local/documentos_legais/${doc}/versoes/${v}` })) })
        }
        if (partes.length === 4 && partes[2] === 'versoes' && VERSAO.test(partes[3])) {
          const dir = path.join(pasta, doc, partes[3])
          if (!fs.existsSync(dir)) return enviar(404, {})
          const textos = {}
          for (const f of fs.readdirSync(dir)) {
            const idioma = f.replace(/\.md$/, '')
            if (IDIOMA.test(idioma)) textos[idioma] = texto(fs.readFileSync(path.join(dir, f), 'utf8'))
          }
          return enviar(200, { fields: { versao: texto(partes[3]), estado: texto('preparada'), textos: { mapValue: { fields: textos } } } })
        }
        if (partes.length === 6 && partes[2] === 'versoes' && VERSAO.test(partes[3]) && partes[4] === 'textos' && IDIOMA.test(partes[5])) {
          const arquivo = path.join(pasta, doc, partes[3], `${partes[5]}.md`)
          if (!fs.existsSync(arquivo)) return enviar(404, {})
          const conteudo = fs.readFileSync(arquivo, 'utf8')
          const hash = crypto.createHash('sha256').update(conteudo, 'utf8').digest('hex')
          return enviar(200, { fields: { versao: texto(partes[3]), idioma: texto(partes[5]), texto: texto(conteudo), hash: texto(hash) } })
        }
        return next()
      })
    },
  }
}

// Bandeiras do menu de idiomas servidas pelo próprio site em /bandeiras/<país>.svg.
// Só entram as bandeiras dos idiomas de src/i18n/registro.js (vêm do pacote flag-icons).
function bandeiras() {
  const pasta = path.resolve('node_modules/flag-icons/flags/4x3')
  const paises = [...new Set(IDIOMAS.map((i) => i.pais.toLowerCase()))]
  const ler = (pais) => fs.readFileSync(path.join(pasta, `${pais}.svg`))
  return {
    name: 'bandeiras',
    buildStart() {
      for (const pais of paises) {
        if (!fs.existsSync(path.join(pasta, `${pais}.svg`))) this.error(`Bandeira não encontrada para o país "${pais}" (registro.js)`)
      }
    },
    configureServer(server) {
      server.middlewares.use('/bandeiras', (req, res, next) => {
        const pais = (req.url ?? '').replace(/^\//, '').replace(/\.svg(\?.*)?$/, '')
        if (!paises.includes(pais)) return next()
        res.setHeader('Content-Type', 'image/svg+xml')
        res.end(ler(pais))
      })
    },
    generateBundle() {
      for (const pais of paises) this.emitFile({ type: 'asset', fileName: `bandeiras/${pais}.svg`, source: ler(pais) })
    },
  }
}

// Fontes das escritas que a Manrope não cobre (japonês, árabe, hindi...): o módulo "virtual:fontes-das-escritas" tem
// só as escritas dos idiomas de src/i18n/registro.js (campo "escrita"), cada uma num CSS baixado só no idioma dela
// (src/fontes/escritas.js). Sem idioma de outra escrita, o módulo é uma função vazia: nada a mais no site.
function fontesDasEscritas() {
  const ID = 'virtual:fontes-das-escritas'
  return {
    name: 'fontes-das-escritas',
    resolveId(id) {
      return id === ID ? `\0${ID}` : null
    },
    load(id) {
      if (id !== `\0${ID}`) return null
      try {
        return moduloDasFontes(IDIOMAS)
      } catch (erro) {
        this.error(erro.message)
      }
    },
  }
}

// Os scripts que rodam antes do site (public/tema.js e public/tag-google.js) saem no build também com o código do conteúdo no
// nome (assets/tema-<código>.js), e é esse nome que as páginas pedem. A Hostinger guarda os .js por 7 dias (no navegador e na
// rede dela): com o nome de sempre, quem já visitou o site continuaria com o script antigo, inclusive o da medição.
function scriptsDaCabeca() {
  const nomes = ['tema.js', 'tag-google.js']
  const saidas = nomes.map((nome) => {
    const fonte = fs.readFileSync(path.join('public', nome))
    const codigo = crypto.createHash('sha256').update(fonte).digest('hex').slice(0, 10)
    return { nome, fonte, fileName: `assets/${nome.replace('.js', '')}-${codigo}.js` }
  })
  return {
    name: 'scripts-da-cabeca',
    apply: 'build',
    generateBundle() {
      for (const { fileName, fonte } of saidas) this.emitFile({ type: 'asset', fileName, source: fonte })
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        for (const { nome, fileName } of saidas) {
          const novo = html.replace(new RegExp(`src="(\\.?/)${nome.replace('.', '\\.')}"`), `src="$1${fileName}"`)
          if (novo === html) throw new Error(`index.html sem o script /${nome}`)
          html = novo
        }
        return html
      },
    },
  }
}

// https://vite.dev/config/
// Prévia para ver de fora (VITE_PREVIA=sim npx vite build --outDir <pasta>): endereços relativos.
// O site de verdade continua com base "/".
export default defineConfig({
  base: process.env.VITE_PREVIA === 'sim' ? './' : '/',
  plugins: [react(), ajudaLocal(), legalLocal(), bandeiras(), fontesDasEscritas(), scriptsDaCabeca()],
  // Os textos do idioma e os dados da obra de demonstração dele (src/demonstracao) num arquivo só: um pedido, não dois.
  build: { rollupOptions: { output: { manualChunks: (id) => /src\/(?:i18n\/textos|demonstracao)\/([a-z]{2}-[A-Z]{2})\.json$/.exec(id.replaceAll('\\', '/'))?.[1] } } },
})
