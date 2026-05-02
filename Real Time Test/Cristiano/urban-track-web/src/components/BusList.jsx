import { NavLink, Badge, Text } from '@mantine/core';
import { useBus } from '../context/BusContext'
import { useTranslation } from 'react-i18next';

const BusList = () => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus } = useBus();

    if (loading) {
        return <p>{t('loading_fleet')}</p>;
    }

    if (Array.isArray(buses) && buses.length === 0) {
        return <Text c="dimmed" size="sm" ta="center" mt="xl">{t('no_buses')}</Text>;
    }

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
                                color={bus.posizione?.statoServizio === 'TRAGITTO' ? 'green' : 'red'}
                                size="sm"
                            >
                                {t('service_satus_values.' + bus.posizione?.statoServizio) || "-"}
                            </Badge>
                        }
                        style={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                        active={selectedBusId === bus.idBus}
                        onClick={() => changeSelectedBus(bus)}
                    >
                    </NavLink>
                ))
            }
        </>
    )
}

export default BusList