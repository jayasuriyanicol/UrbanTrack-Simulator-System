import React, { useEffect } from 'react'
import { useLines } from '../context/LinesContext'
import { useTranslation } from 'react-i18next'

const LineeList = () => {
    const { t } = useTranslation();
    const { lines, loadingLines } = useLines();

    if (loadingLines) {
        return <p>{t('loading_lines')}</p>;
    }

    

    return (
        <>
            {
                lines.map(line => {
                    return (
                        <div key={line.idLinea}>{line.idLinea}</div>
                    )
                })
            }
        </>
    )
}

export default LineeList