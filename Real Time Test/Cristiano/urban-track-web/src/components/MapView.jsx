import { useBus } from '../context/BusContext'
import { useLines } from '../context/LinesContext';
import { MapContainer, TileLayer, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, BUS_ICON, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';
import MapController from './MapController';

const MapView = () => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus } = useBus();
    const { lines, loadingLines, changeSelectedLine, selectedLine } = useLines();

    if (loading) {
        return <p>{t('loading_map')}</p>;
    }

    const visibleBuses = selectedBusId 
        ? buses.filter(bus => bus.idBus === selectedBusId) 
        : buses;
    const selectedBus = buses.find(bus => bus.idBus === selectedBusId);

    return (
        <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "100%", width: "100%" }}>
            <TileLayer url={MAP_TILE_URL} attribution={MAP_TILE_ATTRIBUTION}/>

            <MapController selectedBus={selectedBus} />

            {visibleBuses.filter(bus => bus.posizione?.latitudine !== undefined && bus.posizione?.longitudine !== undefined)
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