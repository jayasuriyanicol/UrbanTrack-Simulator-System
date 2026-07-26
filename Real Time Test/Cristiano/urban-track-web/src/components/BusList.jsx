import { NavLink, Badge, Text, Loader, Box } from '@mantine/core';
import { useBus } from '../context/BusContext';
import { useTranslation } from 'react-i18next';

const BusList = () => {
    const { t } = useTranslation();
    
   
    const { 
        buses = [], 
        loading, 
        selectedBusId, 
        changeSelectedBus, 
        itinerarioCorsa = [], 
        loadingItinerario 
    } = useBus() || {};

    // Standardizzazione come Array sicuro
    const safeBuses = Array.isArray(buses) ? buses : [];
    const safeItinerario = Array.isArray(itinerarioCorsa) ? itinerarioCorsa : [];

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
                    const isSelected = selectedBusId === bus.idBus;

                    return (
                        <NavLink
                            key={bus.idBus}
                            label={t('bus') + ' ' + (bus.matricolaBus || bus.idBus)}
                            description={t('bus_model') + ': ' + (bus.modello || '-')}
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
                            style={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                            active={isSelected}
                            onClick={() => typeof changeSelectedBus === 'function' && changeSelectedBus(bus.idBus)}
                        >
                            {/* CONTENUTO ESPANDIBILE SOTTO LA CARD SELEZIONATA */}
                            {isSelected && (
                                loadingItinerario ? (
                                    <Box p="xs" style={{ textAlign: 'center' }}>
                                        <Loader size="xs" />
                                    </Box>
                                ) : safeItinerario.length === 0 ? (
                                    <Text size="xs" c="dimmed" p="xs">
                                        Nessuna fermata o itinerario disponibile
                                    </Text>
                                ) : (
                                    safeItinerario.map((fermata, index) => (
                                        <NavLink
                                            key={fermata.idFermata || fermata.id || index}
                                            label={`${index + 1}. ${fermata.nome || fermata.nomeFermata}`}
                                            description={fermata.comune ? `Comune: ${fermata.comune}` : undefined}
                                            noWrap
                                            style={{ borderRadius: '4px', margin: '2px 0' }}
                                        />
                                    ))
                                )
                            )}
                        </NavLink>
                    );
                })
            }
        </>
    );
};

export default BusList;