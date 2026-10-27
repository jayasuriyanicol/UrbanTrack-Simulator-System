import { NavLink, Badge, Text, Loader, Box, Group, Paper } from '@mantine/core';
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
                        >
                            {/* CONTENUTO ESPANDIBILE SOTTO LA CARD SELEZIONATA */}
                            {isSelected && (
                                <Box mt="sm">
                                    {/* LAYOUT MIGLIORATO PER LA TRATTA / LINEA (Niente più testi tagliati) */}
                                    <Paper p="xs" mb="sm" radius="sm" withBorder style={{ backgroundColor: '#f8f9fa' }}>
                                        <Group gap="xs" mb={4}>
                                            <Badge color="blue" size="sm" variant="filled">
                                                {bus.linea?.codiceLinea || 'LINEA'}
                                            </Badge>
                                            <Text size="xs" fw={700} c="#002147" style={{ wordBreak: 'break-word', lineHeight: 1.2, flex: 1 }}>
                                                {bus.linea?.nomeLinea || 'Tratta Operativa'}
                                            </Text>
                                        </Group>
                                    </Paper>

                                    {loadingItinerario ? (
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
                                    )}
                                </Box>
                            )}
                        </NavLink>
                    );
                })
            }
        </>
    );
};

export default BusList;