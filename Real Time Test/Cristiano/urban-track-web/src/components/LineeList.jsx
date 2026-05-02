import React from 'react'
import { NavLink, Badge, Text } from '@mantine/core';
import { useLines } from '../context/LinesContext'
import { useTranslation } from 'react-i18next';

const LineeList = () => {
    const { t } = useTranslation();
    const { lines, loadingLines, selectedLineId, changeSelectedLine } = useLines();

    if (loadingLines) {
        return <p>{t('loading_lines')}</p>;
    }

    if (Array.isArray(lines) && lines.length === 0) {
        return <Text c="dimmed" size="sm" ta="center" mt="xl">{t('no_lines')}</Text>;
    }

    return (
        <>
            {
                lines.map(line => (
                    <NavLink
                        key={line.idLinea}
                        label={line.nomeLinea}
                        description={t('line_code') + ': ' + line.codiceLinea}
                        shadow="sm" padding="lg" mb="sm"
                        style={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                        active={selectedLineId === line.idLinea}
                        onClick={() => changeSelectedLine(line)}
                    >
                    </NavLink>
                ))
            }
        </>
    )
}

export default LineeList;