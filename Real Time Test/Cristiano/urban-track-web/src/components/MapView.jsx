import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Popup, Polyline, Marker } from 'react-leaflet';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, BUS_ICON, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';
import MapController from './MapController';
import BusCardDettagli from './BusCardDettagli';
import FermataCardDettagli from './FermataCardDettagli';
import ItinerarioCorsa from './ItinerarioCorsa';
import L from 'leaflet';
import { coordinateValue } from '../utils/realtime';

// *Definition of the stop icon for the map markers
const STOP_ICON = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3448/3448623.png',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});

const MapView = () => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus } = useBus();
    const { selectedLineRoute } = useLines();

    const [fermataSelezionata, setFermataSelezionata] = useState(null);
    const [corsaSelezionataId, setCorsaSelezionataId] = useState(null);
    const [itinerarioBusRealeId, setItinerarioBusRealeId] = useState(null); // idBus per l'itinerario guidato da GPS reale
    const [fermataItinerarioId, setFermataItinerarioId] = useState(null);
    const [tutteLeFermate, setTutteLeFermate] = useState([]);
    const [loadingFermate, setLoadingFermate] = useState(true);
    const [idBusCardChiusa, setIdBusCardChiusa] = useState(null);

    useEffect(() => {
        const caricaFermateGlobale = async () => {
            try {
                const res = await fetch('http://localhost:8080/api/fermate');
                if (!res.ok) throw new Error(`Errore server: ${res.status}`);

                const data = await res.json();
                setTutteLeFermate(data);
            } catch (err) {
                console.error("Errore nel caricamento globale delle fermate dal DB:", err);
                setTutteLeFermate([]);
            } finally {
                setLoadingFermate(false);
            }
        };

        caricaFermateGlobale();
    }, []);

    if (loading || loadingFermate) {
        return <p>{t('loading_map')}</p>;
    }

    const mostraCardBus = selectedBusId != null && idBusCardChiusa !== selectedBusId;
    const visibleBuses = selectedBusId && mostraCardBus
        ? buses.filter(bus => bus.idBus === selectedBusId)
        : buses;
    const selectedBus = buses.find(bus => bus.idBus === selectedBusId);
    const busInItinerario = buses.find(bus => bus.idBus === itinerarioBusRealeId);

    const isValidCoordinate = (val) => coordinateValue(val) !== null;

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>

            <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "100%", width: "100%" }}>

                {/*Minimal style to render the map in grayscale*/}
                <style>{`
                            .mappa{
                            filter: grayscale(100%) brightness(1.05) contrast(0.9) opacity(0.75);}`}</style>

                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    className="mappa"
                />

                <MapController selectedBus={mostraCardBus ? selectedBus : busInItinerario} />

                {/*Route line on the map*/}
                {selectedLineRoute && selectedLineRoute.length > 0 && (
                    <Polyline
                        positions={selectedLineRoute.filter(coord =>
                            Array.isArray(coord) && isValidCoordinate(coord[0]) && isValidCoordinate(coord[1])
                        )}
                        color="blue"
                        weight={5}
                        opacity={0.7}
                    />
                )}

                {/*Bus stops on the map*/}
                {tutteLeFermate
                    .filter(f => isValidCoordinate(f.latitudine) && isValidCoordinate(f.longitudine))
                    .map((fermata, index) => {
                        const chiaveFermata = `fermata-fissa-${fermata.idFermata || index}`;

                        return (
                            <Marker
                                key={chiaveFermata}
                                position={[coordinateValue(fermata.latitudine), coordinateValue(fermata.longitudine)]}
                                icon={STOP_ICON}
                                eventHandlers={{
                                    click: (e) => {
                                        if (e && e.originalEvent) {
                                            e.originalEvent.stopPropagation();
                                        }
                                        setFermataSelezionata(fermata);
                                        setCorsaSelezionataId(null);
                                        setItinerarioBusRealeId(null);
                                        setFermataItinerarioId(null);
                                        setIdBusCardChiusa(selectedBusId);
                                    },
                                }}
                            />
                        );
                    })
                }

                {/*Bus Markers*/}
                {visibleBuses
                    .filter(bus => bus.posizione && isValidCoordinate(bus.posizione.latitudine) && isValidCoordinate(bus.posizione.longitudine))
                    .map((bus) => (
                        <DriftMarker
                            key={bus.idBus}
                            position={[coordinateValue(bus.posizione.latitudine), coordinateValue(bus.posizione.longitudine)]}
                            icon={BUS_ICON}
                            duration={DRIFT_INTERVAL_MS}
                            eventHandlers={{
                                click: () => {
                                changeSelectedBus(bus);
                                setIdBusCardChiusa(null);
                                    setFermataSelezionata(null);
                                    setCorsaSelezionataId(null);
                                    setItinerarioBusRealeId(null);
                                    setFermataItinerarioId(null);
                                },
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

            {/*Card showing the details of a selected bus*/}
            {selectedBusId && mostraCardBus && (
                <BusCardDettagli
                    idBus={selectedBusId}
                    onClose={() => setIdBusCardChiusa(selectedBusId)}
                    onVediItinerario={(idBus) => {
                        setItinerarioBusRealeId(idBus);
                        setCorsaSelezionataId(null);
                        setFermataSelezionata(null);
                        setFermataItinerarioId(null);
                        setIdBusCardChiusa(selectedBusId);
                    }}
                />
            )}

            {/*Card showing the details of a selected stop*/}
            {fermataSelezionata && !corsaSelezionataId && !itinerarioBusRealeId && (
                <FermataCardDettagli
                    idFermata={fermataSelezionata.idFermata}
                    nomeFermata={fermataSelezionata.nomeFermata}
                    onClose={() => setFermataSelezionata(null)}
                    onSelectCorsa={(selezionato) => {
                        const idBus = selezionato?.idBus;
                        if (!idBus) return;
                        setItinerarioBusRealeId(idBus);
                        setCorsaSelezionataId(selezionato?.idLinea || null);
                        setFermataItinerarioId(fermataSelezionata.idFermata);
                        setFermataSelezionata(null);
                        setIdBusCardChiusa(selectedBusId);
                    }}
                />
            )}

            {/*Card showing the itinerary of a selected route or the real-time position of a bus*/}
            {(corsaSelezionataId || itinerarioBusRealeId) && (
                <ItinerarioCorsa
                    idLinea={corsaSelezionataId}
                    idBus={itinerarioBusRealeId}
                    idFermataSelezionata={fermataItinerarioId}
                    onClose={() => {
                        setCorsaSelezionataId(null);
                        setItinerarioBusRealeId(null);
                        setFermataItinerarioId(null);
                    }}
                />
            )}
        </div>
    );
};

export default MapView;