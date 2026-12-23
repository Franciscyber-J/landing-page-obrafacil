// MODULOS=<pasta node_modules do site> AJUDA=<saída do publicador> node docs/previas/site_maquete/gerador/gerar.mjs
import { PREVIA, contexto, gravarBase } from './comum.mjs';
import { inicio } from './inicio.mjs';
import { artigo, central } from './central.mjs';
import { modelo, modelos } from './modelos.mjs';
import { opcoes } from './opcoes.mjs';

gravarBase();
for (const cod of Object.keys(PREVIA)) { const c = contexto(cod); inicio(c); central(c, process.env.AJUDA); artigo(c, process.env.AJUDA); modelos(c); modelo(c); }
opcoes();
