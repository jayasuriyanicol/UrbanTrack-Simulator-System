import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { MAP_TILE_URL, MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, BUS_ICON, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';

const MapView = ({ buses, loading }) => {
    const { t } = useTranslation();

    if (loading) {
        return <p>{t('loading_map')}</p>;
    }

    return (
        <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "99vh", width: "99vw" }}>
            <TileLayer url={MAP_TILE_URL} />

            {buses.filter(bus => bus.posizione.latitudine !== undefined && bus.posizione.longitudine !== undefined)
                .map((bus) => (
                    <DriftMarker
                        key={bus.idBus}
                        position={[bus.posizione.latitudine, bus.posizione.longitudine]}
                        icon={BUS_ICON}
                        duration={DRIFT_INTERVAL_MS}
                    >
                        <Popup>
                            <strong>{t('bus_id')} {bus.idBus}</strong><br />
                            {t('service_status')}: {bus.posizione.statoServizio}<br />
                            {t('speed')}: {bus.posizione.velocitaMezzo} km/h
                        </Popup>
                    </DriftMarker>
                ))
            }
        </MapContainer>
    );
};

export default MapView;