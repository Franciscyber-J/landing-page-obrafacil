// "Só o que muda" entre os planos, embaixo dos cartões de preço: o ajudante (três perguntas curtas, que apontam o plano e o
// motivo) e o quadro com as linhas em que os planos diferem. Três colunas a partir de 600 px; no celular, dois planos frente a
// frente, com a troca em cima, e as linhas iguais nos dois somem (sobra uma frase dizendo que o resto é igual).
// Preço, período e botão de cada plano vêm prontos de Precos.jsx, que segue o mensal ou anual escolhido.
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Minus } from 'lucide-react';
import {
    ESPACO_MB, LINHAS, PERGUNTAS_DO_AJUDANTE, PLANOS, RESPOSTAS_INICIAIS, iguais, parDoPlano, planoIndicado, trocarLado,
} from '../../comparacaoDosPlanos.js';
import { caminhoIa, caminhoTrazer } from '../../i18n/idiomas.js';
import { useIdioma } from '../../i18n/RotaDoIdioma.jsx';
import styles from './Comparacao.module.css';

const c = (chave) => `pricing.comparar.${chave}`;

function PrecoCurto({ valor, prazo }) {
    return (
        <p className={styles.preco}>
            <bdi>{valor}</bdi>
            <small>{prazo}</small>
        </p>
    );
}

function Ajudante({ planos, respostas, aoResponder }) {
    const { t } = useTranslation();
    const id = useId();
    const { plano: indicado, motivos } = planoIndicado(respostas);
    const plano = planos.find((p) => p.id === indicado);
    return (
        <div className={styles.ajudante}>
            <h3 className={styles.titulo}>{t(c('titulo'))}</h3>
            <form className={styles.perguntas} onSubmit={(e) => e.preventDefault()}>
                {PERGUNTAS_DO_AJUDANTE.map((p) => (
                    <fieldset key={p.id}>
                        <legend>{t(c(p.texto))}</legend>
                        <div className={styles.opcoes}>
                            {p.respostas.map(([valor, chave]) => (
                                <label key={valor}>
                                    <input type="radio" name={`${id}-${p.id}`} value={valor} checked={respostas[p.id] === valor} onChange={() => aoResponder({ ...respostas, [p.id]: valor })} />
                                    <span>{t(c(chave))}</span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                ))}
            </form>
            <div className={styles.resposta}>
                <div role="status">
                    <p key={indicado} className={styles.indicado}>{plano.nomeCurto}</p>
                    <PrecoCurto valor={plano.precoCurto} prazo={plano.prazo} />
                    <p className={styles.motivo}>{motivos.map((m) => t(c(m))).join(' ')}</p>
                </div>
                <a {...plano.link} className="acao">{plano.chamada}</a>
            </div>
        </div>
    );
}

function Celula({ linha, plano, ...resto }) {
    const { t } = useTranslation();
    const { valor, numero, nota, tipo } = linha.celulas[plano];
    const Sinal = { sim: Check, nao: Minus }[tipo];
    const repete = plano === 'pro' && iguais(linha, 'obraUnica', 'pro');
    return (
        <div role="cell" {...resto} className={`${styles.celula} ${tipo === 'nao' ? styles.sem : ''} ${repete ? styles.repete : ''}`}>
            <p className={styles.valor}>
                {Sinal && <Sinal size={19} strokeWidth={2} aria-hidden="true" />}
                <span>{numero ?? t(c(valor))}</span>
            </p>
            {nota && <p className={styles.nota}>{t(c(nota))}</p>}
            {linha.id === 'espaco' && (
                <span className={styles.regua} aria-hidden="true"><i style={{ width: `${(ESPACO_MB[plano] / ESPACO_MB.pro) * 100}%` }} /></span>
            )}
        </div>
    );
}

function Escolha({ planos, valor, rotulo, aoTrocar }) {
    return (
        <label>
            <span aria-hidden="true">{planos.find((p) => p.id === valor).nomeCurto}</span>
            <select aria-label={rotulo} value={valor} onChange={(e) => aoTrocar(e.target.value)}>
                {planos.map((p) => <option key={p.id} value={p.id}>{p.nomeCurto}</option>)}
            </select>
            <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
        </label>
    );
}

export default function Comparacao({ planos, seletor }) {
    const { t } = useTranslation();
    // A linha da IA e a de trazer a obra de um arquivo entram no idioma junto com a página de cada uma, com os textos.
    const codigo = useIdioma();
    const paginas = { ia: caminhoIa(codigo), trazer: caminhoTrazer(codigo) };
    const linhas = LINHAS.filter((l) => !(l.id in paginas) || paginas[l.id]);
    const [respostas, setRespostas] = useState(RESPOSTAS_INICIAIS);
    const [par, setPar] = useState({ a: 'gratis', b: 'pro' });
    const marcado = planoIndicado(respostas).plano;
    const responder = (novas) => {
        setRespostas(novas);
        setPar(parDoPlano(planoIndicado(novas).plano));
    };
    // O lado de cada plano no celular; sem lado, a coluna some lá (o CSS decide pela largura, o HTML é o mesmo).
    const doPlano = (id) => ({
        'data-lado': { [par.a]: 'a', [par.b]: 'b' }[id],
        'data-marcado': id === marcado || undefined,
    });
    const chaveDoPar = PLANOS.filter((id) => id === par.a || id === par.b).join('-');

    return (
        <div className={styles.comparacao}>
            <Ajudante planos={planos} respostas={respostas} aoResponder={responder} />

            <div className={styles.seletorSolto}>{seletor}</div>
            <div role="table" aria-label={t(c('quadro'))} className={styles.quadro} data-par={chaveDoPar}>
                <div className={styles.cabeca} role="rowgroup">
                    <div className={styles.linha} role="row">
                        <div role="columnheader" className={styles.canto}>
                            <span className="somente-leitor">{t(c('item'))}</span>
                            <div className={styles.seletorDoCanto}>{seletor}</div>
                            <div className={styles.trocar}>
                                <Escolha planos={planos} valor={par.a} rotulo={t(c('primeiro'))} aoTrocar={(id) => setPar(trocarLado(par, 'a', id))} />
                                <Escolha planos={planos} valor={par.b} rotulo={t(c('segundo'))} aoTrocar={(id) => setPar(trocarLado(par, 'b', id))} />
                            </div>
                        </div>
                        {planos.map((p) => (
                            <div key={p.id} role="columnheader" className={styles.plano} {...doPlano(p.id)}>
                                <p className={styles.nome}>{p.nomeCurto}</p>
                                <PrecoCurto valor={p.precoCurto} prazo={p.precos ? p.prazo : t(c('tempoGratis'))} />
                            </div>
                        ))}
                    </div>
                </div>
                <div role="rowgroup">
                    {linhas.map((linha) => (
                        <div key={linha.id} role="row" className={styles.linha} data-igual-nos-pagos={iguais(linha, 'obraUnica', 'pro') || undefined}>
                            <div role="rowheader" className={styles.rotulo}>
                                {t(c(linha.id))}
                                {linha.nota && <small>{t(c(linha.nota))}</small>}
                            </div>
                            {planos.map((p) => <Celula key={p.id} linha={linha} plano={p.id} {...doPlano(p.id)} />)}
                        </div>
                    ))}
                </div>
            </div>
            <p className={styles.resto}>{t(c('iguais'))}</p>
            <div className={styles.acoes}>
                {planos.map((p) => <a key={p.id} {...p.link} className="acao-contorno" {...doPlano(p.id)}>{p.chamada}</a>)}
            </div>
        </div>
    );
}
