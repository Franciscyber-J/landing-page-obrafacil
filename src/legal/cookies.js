// Escolha de cookies da pessoa (fica no navegador). Nada do Google é baixado antes do aceite: quem liga e desliga a
// medição é public/tag-google.js (window.obrafacilMedicao); aqui se guarda a escolha, se avisa a medição e se registra o
// aceite (registroDoAceite.js).

import { registrarAceite } from './registroDoAceite.js';

const CHAVE = 'obrafacil:cookies';
export const EVENTO_ABRIR = 'obrafacil:cookies-abrir';

export function lerEscolha() {
    try {
        return window.localStorage.getItem(CHAVE);
    } catch {
        return null;
    }
}

export function aplicarEscolha(aceito) {
    try {
        window.localStorage.setItem(CHAVE, aceito ? 'aceito' : 'recusado');
    } catch {
        // sem permissão para guardar: vale só nesta visita
    }
    registrarAceite(aceito);
    const medicao = window.obrafacilMedicao;
    if (aceito) medicao?.ligar();
    // A tag que já estava na página só sai de verdade com a página aberta de novo, agora sem ela.
    else if (medicao?.desligar()) window.location.reload();
}

// Reabre o aviso (link "Cookies" do rodapé).
export function abrirAvisoCookies() {
    window.dispatchEvent(new Event(EVENTO_ABRIR));
}
