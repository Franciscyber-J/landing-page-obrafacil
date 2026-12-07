// Página "não encontrada" (404) do idioma: o servidor a entrega, com o status 404, em qualquer endereço que não
// existe (src/naoEncontrado.js). Fora do Google (noindex), com o caminho para a página inicial e a Central de Ajuda do
// idioma. Mesmo desenho das páginas de quem já é cliente (cabeça em painel azul), claro e escuro, direita para a
// esquerda no árabe e no hebraico.
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { caminhoAjuda, caminhoInicio } from '../i18n/idiomas.js';
import { Cabeca, Pagina } from './conta/partes.jsx';
import useCabecaDaPagina from './conta/useCabecaDaPagina.js';
import styles from './conta/Conta.module.css';

export default function PaginaNaoEncontrada({ codigo }) {
    const { t } = useTranslation();
    useCabecaDaPagina({ titulo: t('naoEncontrado.metaTitulo'), descricao: t('naoEncontrado.metaDescricao'), semIndexar: true });
    return (
        <Pagina>
            <Cabeca
                icone={SearchX}
                sobretitulo={t('naoEncontrado.sobretitulo')}
                titulo={t('naoEncontrado.titulo')}
                texto={t('naoEncontrado.texto')}
            >
                <Link to={caminhoInicio(codigo)} className={`acao ${styles.botao}`}>{t('naoEncontrado.inicio')}</Link>
                <Link to={caminhoAjuda(codigo)} className={`acao-clara ${styles.botao}`}>{t('ajuda.titulo')}</Link>
            </Cabeca>
        </Pagina>
    );
}
