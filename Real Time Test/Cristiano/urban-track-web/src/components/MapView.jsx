import { useBus } from '../context/BusContext'
import { useLines } from '../context/LinesContext';
import { MapContainer, TileLayer, Popup, Polyline, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, BUS_ICON, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';
import MapController from './MapController';

const MapView = () => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus } = useBus();
    const { lines, loadingLines, changeSelectedLine, selectedLineId, selectedLineRoute } = useLines();

    if (loading) {
        return <p>{t('loading_map')}</p>;
    }

    const visibleBuses = selectedBusId
        ? buses.filter(bus => bus.idBus === selectedBusId)
        : buses;
    const selectedBus = buses.find(bus => bus.idBus === selectedBusId);

    const selectedLine = lines.find(line => line.idLinea === selectedLineId);

    // Funzione helper per verificare se una coordinata è un vero numero valido
    const isValidCoordinate = (val) => typeof val === 'number' && !isNaN(val);

    return (
        <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "100%", width: "100%" }}>
            <TileLayer url={MAP_TILE_URL} attribution={MAP_TILE_ATTRIBUTION} />

            <MapController selectedBus={selectedBus} />

            {/* 1. TRACCIATO STRADALE: Filtro ultra-rigido */}
            {selectedLineRoute && selectedLineRoute.length > 0 && (
                <Polyline
                    positions={selectedLineRoute.filter(coord => 
                        Array.isArray(coord) && 
                        isValidCoordinate(coord[0]) && 
                        isValidCoordinate(coord[1])
                    )}
                    color="blue"
                    weight={5}
                    opacity={0.7}
                />
            )}

            {/* 2. FERMATE SULLA MAPPA: Filtro ultra-rigido */}
            {selectedLine && selectedLine.percorso && selectedLine.percorso
                .filter(point => 
                    point?.fermata && 
                    isValidCoordinate(point.fermata.latitudine) && 
                    isValidCoordinate(point.fermata.longitudine)
                )
                .map((point) => (
                    <CircleMarker
                        key={point.fermata.idFermata || point.ordine}
                        center={[point.fermata.latitudine, point.fermata.longitudine]}
                        radius={6}
                        color="blue"
                        fillColor="white"
                        fillOpacity={1}
                        weight={2}
                    >
                        <Popup>
                            <strong>{point.fermata.nomeFermata}</strong>
                        </Popup>
                    </CircleMarker>
                ))}

            {visibleBuses
                .filter(bus => 
                    bus.posizione && 
                    isValidCoordinate(bus.posizione.latitudine) && 
                    isValidCoordinate(bus.posizione.longitudine)
                )
                .map((bus) => (
                    <DriftMarker
                        key={bus.idBus}
                        position={[bus.posizione.latitudine, bus.posizione.longitudine]}
                        icon={BUS_ICON}
                        duration={DRIFT_INTERVAL_MS}
                        eventHandlers={{
                            click: () => changeSelectedBus(bus),
                        }}
                    >
                        <Popup>
                            <strong>{t('bus_id')} {bus.idBus}</strong><br />
                            {t('service_status')}: {t('service_satus_values.' + bus.posizione?.statoServizio) || "-"}<br />
                            {t('speed')}: {bus.posizione.velocitaMezzo} km/h
                        </Popup>
                    </DriftMarker>
                ))
            }
        </MapContainer>
    );
};

export default MapView;