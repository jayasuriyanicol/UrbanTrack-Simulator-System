import { NavLink, Badge, Text } from '@mantine/core';
import { useBus } from '../context/BusContext';
import { useTranslation } from 'react-i18next';

const BusList = () => {
    const { t } = useTranslation();
    
    const {
        buses = [],
        loading,
        selectedBusId,
        changeSelectedBus
    } = useBus() || {};

    const safeBuses = Array.isArray(buses) ? buses : [];

    if (loading) {
        return <p>{t('loading_fleet')}</p>;
    }

    if (safeBuses.length === 0) {
        return <Text c="dimmed" size="sm" ta="center" mt="xl">{t('no_buses')}</Text>;
    }

    return (
        <>
            {
                safeBuses.map(bus => {
                    if (!bus) return null;
                    const isSelected = Number(selectedBusId) === Number(bus.idBus);

                    return (
                        <NavLink
                            key={bus.idBus}
                            label={
                                <div>
                                    <Text fw={600} size="sm">{t('bus') + ' ' + (bus.matricolaBus || bus.idBus)}</Text>
                                    <Text size="xs" c="dimmed">{t('bus_model') + ': ' + (bus.modello || '-')}</Text>
                                </div>
                            }
                            shadow="sm"
                            padding="lg"
                            mb="sm"
                            rightSection={
                                <Badge
                                    color={bus.posizione?.statoServizio === 'TRAGITTO' ? 'green' : 'red'}
                                    size="sm"
                                >
                                    {t('service_satus_values.' + bus.posizione?.statoServizio) || "-"}
                                </Badge>
                            }
                            style={{ borderRadius: '8px', border: '1px solid #e0e0e0', alignItems: 'flex-start' }}
                            active={isSelected}
                            onClick={() => typeof changeSelectedBus === 'function' && changeSelectedBus(bus.idBus)}
                        />
                    );
                })
            }
        </>
    );
};

export default BusList;