import { useTranslation } from 'react-i18next';
import { PASSOS_DE_TRAZER } from '../../trazer.js';
import styles from './Trazer.module.css';

export default function Passos() {
    const { t } = useTranslation();
    return (
        <ol className={styles.passos}>
            {PASSOS_DE_TRAZER.map((id, n) => (
                <li key={id}>
                    <h3><span>{n + 1}</span>{t(`trazer.passos.${id}.titulo`)}</h3>
                    <p>{t(`trazer.passos.${id}.texto`)}</p>
                </li>
            ))}
        </ol>
    );
}
