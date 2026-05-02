import React from 'react'
import { useLines } from '../context/LinesContext'
import { useTranslation } from 'react-i18next'

const LineeList = () => {
    const { t } = useTranslation();
    const { lines, loadingLines } = useLines();

    if (loadingLines) {
        return <p>{t('loading_lines')}</p>;
    }

    return (
        <div>LineeList</div>
    )
}

export default LineeList