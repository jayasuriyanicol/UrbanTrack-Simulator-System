import { NavLink, Badge, Text } from '@mantine/core';
import React from 'react'
import { useTranslation } from 'react-i18next';

const BusList = ({ buses, loading }) => {
    if (loading) {
        return <p>{t('loading_fleet')}</p>;
    }

    if (buses.lenght === 0) {
        return <Text c="dimmed" size="sm" ta="center" mt="xl">{t('no_buses')}</Text>;
    }

    const { t } = useTranslation();

    return (
        <>
            {
                buses.map(bus => (
                    <NavLink
                        key={bus.idBus}
                        label={t('bus') + ' ' + bus.matricolaBus}
                        description={t('bus_model') + ': ' + bus.modello}
                        shadow="sm" padding="lg" mb="sm"
                        rightSection={
                            <Badge
                                color={bus.posizione.statoServizio === 'TRAGITTO' ? 'green' : 'red'}
                                size="sm"
                            >
                                {bus.statoServizio}
                            </Badge>
                        }
                        style={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                    >
                    </NavLink>
                ))
            }
        </>
    )
}

export default BusList