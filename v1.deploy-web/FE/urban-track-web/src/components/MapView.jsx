import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Popup, Polyline, Marker } from 'react-leaflet';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { API_BASE_URL, MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';
import MapController from './MapController';
import BusCardDettagli from './BusCardDettagli';
import FermataCardDettagli from './FermataCardDettagli';
import ItinerarioCorsa from './ItinerarioCorsa';
import L from 'leaflet';
import { coordinateValue } from '../utils/realtime';

// *Definition of the stop icon for the map markers
const STOP_ICON = L.divIcon({
    className: 'stop-map-icon-container',
    html: '<span class="stop-map-glyph"><span class="stop-map-dot"></span></span>',
    iconSize: [28, 34],
    iconAnchor: [14, 30]
});

const getBusMapIcon = (status) => {
    const normalizedStatus = status?.toUpperCase();
    const className = normalizedStatus === 'TRAGITTO'
        ? 'bus-map-marker-transit'
        : normalizedStatus === 'CAPOLINEA'
            ? 'bus-map-marker-terminal'
            : '';

    return L.divIcon({
        className: 'bus-map-icon-container',
        html: `<span class="bus-map-glyph ${className}"><span class="bus-map-window"></span><span class="bus-map-wheel bus-map-wheel-left"></span><span class="bus-map-wheel bus-map-wheel-right"></span></span>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
    });
};

const MapView = ({ isActive = true }) => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus, clearSelectedBus } = useBus();
    const { selectedLineRoute } = useLines();

    const [pannelloAttivo, setPannelloAttivo] = useState(null);
    const [centraFermata, setCentraFermata] = useState(null);
    const [tutteLeFermate, setTutteLeFermate] = useState([]);
    const [loadingFermate, setLoadingFermate] = useState(true);

    useEffect(() => {
        const caricaFermateGlobale = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/fermate`);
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

    useEffect(() => {
        if (!isActive) {
            setPannelloAttivo(null);
            return;
        }
        if (selectedBusId != null) {
            setPannelloAttivo({ tipo: 'bus', idBus: Number(selectedBusId) });
        }
    }, [isActive, selectedBusId]);

    if (loading || loadingFermate) {
        return <p>{t('loading_map')}</p>;
    }

    const mostraCardBus = isActive && pannelloAttivo?.tipo === 'bus';
    const selectedBus = buses.find(bus => Number(bus.idBus) === Number(selectedBusId));
    const busInItinerario = buses.find(bus =>
        Number(bus.idBus) === Number(pannelloAttivo?.tipo === 'itinerario' ? pannelloAttivo.idBus : null));

    const isValidCoordinate = (val) => coordinateValue(val) !== null;

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>

            <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "100%", width: "100%" }}>

                {/*Minimal style to render the map in grayscale*/}
                <style>{`
                            .mappa{
                            filter: grayscale(100%) brightness(1.05) contrast(0.9) opacity(0.75);}
                    @keyframes busMapBlink {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.28; }
                    }
                    @keyframes busMapBeacon {
                        0%, 100% { box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.18); }
                        50% { box-shadow: 0 0 0 9px rgba(37, 99, 235, 0.04); }
                    }
                    .bus-map-icon-container { background: transparent; border: 0; }
                    .stop-map-icon-container { background: transparent; border: 0; }
                    .stop-map-glyph {
                        position: relative;
                        display: block;
                        width: 24px;
                        height: 24px;
                        border-radius: 50% 50% 50% 0;
                        transform: rotate(-45deg);
                        background: #1d4ed8;
                        border: 2px solid #fff;
                        box-shadow: 0 2px 5px rgba(15, 23, 42, 0.3);
                    }
                    .stop-map-dot {
                        position: absolute;
                        width: 7px;
                        height: 7px;
                        top: 6px;
                        left: 6px;
                        border-radius: 50%;
                        background: #dbeafe;
                    }
                    .bus-map-glyph {
                        position: relative;
                        display: block;
                        width: 27px;
                        height: 31px;
                        margin: 2px auto;
                        border-radius: 9px 9px 7px 7px;
                        background: #0f3d68;
                        border: 2px solid #fff;
                        box-shadow: 0 2px 5px rgba(15, 23, 42, 0.35);
                        box-sizing: border-box;
                    }
                    .bus-map-window {
                        position: absolute;
                        left: 5px;
                        top: 5px;
                        width: 13px;
                        height: 9px;
                        border-radius: 3px;
                        background: #dbeafe;
                    }
                    .bus-map-wheel {
                        position: absolute;
                        bottom: -3px;
                        width: 6px;
                        height: 7px;
                        border-radius: 0 0 3px 3px;
                        background: #0f172a;
                    }
                    .bus-map-wheel-left { left: 3px; }
                    .bus-map-wheel-right { right: 3px; }
                    .bus-map-marker-terminal { animation: busMapBlink 1s ease-in-out infinite; }
                    .bus-map-marker-transit { animation: busMapBeacon 1.2s ease-in-out infinite; }
                    @media (prefers-reduced-motion: reduce) {
                        .bus-map-marker-terminal,
                        .bus-map-marker-transit { animation: none !important; }
                    }
                    @media (max-width: 48em) {
                        .urbantrack-bus-card,
                        .urbantrack-stop-card,
                        .urbantrack-itinerary-card {
                            top: auto !important;
                            right: 12px !important;
                            bottom: 12px !important;
                            left: 12px !important;
                            width: auto !important;
                            max-height: 66dvh !important;
                            transform: none !important;
                        }
                    }`}</style>

                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    className="mappa"
                />

                <MapController
                    selectedBus={isActive && pannelloAttivo?.tipo !== 'fermata'
                        ? (mostraCardBus ? selectedBus : busInItinerario)
                        : null}
                    selectedStop={isActive && pannelloAttivo?.tipo === 'fermata'
                        ? centraFermata
                        : null}
                />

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
                                        clearSelectedBus();
                                        setPannelloAttivo({ tipo: 'fermata', fermata });
                                        setCentraFermata({ ...fermata, nonce: Date.now() });
                                    },
                                }}
                            />
                        );
                    })
                }

                {/*Bus Markers*/}
                {buses
                    .filter(bus => bus.posizione && isValidCoordinate(bus.posizione.latitudine) && isValidCoordinate(bus.posizione.longitudine))
                    .map((bus) => (
                        <DriftMarker
                            key={bus.idBus}
                            position={[coordinateValue(bus.posizione.latitudine), coordinateValue(bus.posizione.longitudine)]}
                            icon={getBusMapIcon(bus.posizione?.statoServizio)}
                            duration={DRIFT_INTERVAL_MS}
                            eventHandlers={{
                                click: () => {
                                    setPannelloAttivo({ tipo: 'bus', idBus: Number(bus.idBus) });
                                    changeSelectedBus(bus);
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
            {mostraCardBus && (
                <BusCardDettagli
                    idBus={pannelloAttivo.idBus}
                    onClose={() => {
                        setPannelloAttivo(null);
                        clearSelectedBus();
                    }}
                    onVediItinerario={(idBus) => {
                        clearSelectedBus();
                        setPannelloAttivo({ tipo: 'itinerario', idBus, idLinea: null, idFermata: null });
                    }}
                />
            )}

            {/*Card showing the details of a selected stop*/}
            {isActive && pannelloAttivo?.tipo === 'fermata' && (
                <FermataCardDettagli
                    idFermata={pannelloAttivo.fermata.idFermata}
                    nomeFermata={pannelloAttivo.fermata.nomeFermata}
                    onClose={() => setPannelloAttivo(null)}
                    onSelectCorsa={(selezionato) => {
                        const idBus = selezionato?.idBus;
                        if (!idBus) return;
                        setPannelloAttivo({
                            tipo: 'itinerario',
                            idBus,
                            idLinea: selezionato?.idLinea || null,
                            idFermata: pannelloAttivo.fermata.idFermata,
                            fermataOrigine: pannelloAttivo.fermata
                        });
                    }}
                />
            )}

            {/*Card showing the itinerary of a selected route or the real-time position of a bus*/}
            {isActive && pannelloAttivo?.tipo === 'itinerario' && (
                <ItinerarioCorsa
                    idLinea={pannelloAttivo.idLinea}
                    idBus={pannelloAttivo.idBus}
                    idFermataSelezionata={pannelloAttivo.idFermata}
                    onClose={() => {
                        if (pannelloAttivo.fermataOrigine) {
                            clearSelectedBus();
                            setPannelloAttivo({
                                tipo: 'fermata',
                                fermata: pannelloAttivo.fermataOrigine
                            });
                            setCentraFermata({
                                ...pannelloAttivo.fermataOrigine,
                                nonce: Date.now()
                            });
                            return;
                        }
                        setPannelloAttivo(null);
                    }}
                />
            )}
        </div>
    );
};

export default MapView;
