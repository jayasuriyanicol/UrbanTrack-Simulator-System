import { useState, useEffect, useRef } from 'react';
import { useMap, MapContainer, TileLayer, Popup, Polyline, Marker } from 'react-leaflet';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import 'leaflet/dist/leaflet.css';
import * as LDM from "react-leaflet-drift-marker";
const DriftMarker = LDM.default?.default || LDM.default || LDM;
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, BUS_ICON, DRIFT_INTERVAL_MS } from '../constants/appConstants';
import { useTranslation } from 'react-i18next';
import MapController from './MapController';
import BusCardDettagli from './BusCardDettagli';
import FermataCardDettagli from './FermataCardDettagli';
import L from 'leaflet';

// Definizione dell'icona grafica fissa per il cartello della fermata
const STOP_ICON = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3448/3448623.png',
    iconSize: [24, 24], 
    iconAnchor: [12, 12]
});

const MapView = () => {
    const { t } = useTranslation();
    const { buses, loading, selectedBusId, changeSelectedBus } = useBus();
    const { lines, loadingLines, changeSelectedLine, selectedLineId, selectedLineRoute } = useLines();
    
    // STATI LOGICI LA CUI CHIUSURA NON TOCCA I CONTEXT DI CRISTIANO
    const [fermataSelezionata, setFermataSelezionata] = useState(null);
    const [tutteLeFermate, setTutteLeFermate] = useState([]); 
    const [loadingFermate, setLoadingFermate] = useState(true);

    // Stato locale aggiuntivo per forzare la chiusura visiva della card del bus senza mandare in crash l'hook di Cristiano
    const [mostraCardBus, setMostraCardBus] = useState(false);

    useEffect(() => {
        const caricaFermateGlobale = async () => {
            try {
                const res = await fetch('http://localhost:8080/api/fermate'); 
                if (!res.ok) throw new Error(`Errore server: ${res.status}`);
                
                const data = await res.json();
                setTutteLeFermate(data);
            } catch (err) {
                console.error("Errore nel caricamento globale delle fermate dal DB:", err);
                
                // TODO In questo caso, possiamo inserire più fermate, da sistemare
                setTutteLeFermate([
                    { idFermata: 83, nomeFermata: "ROMA | Rebibbia (Metro B)", latitudine: 41.925584, longitudine: 12.573600 },
                    { idFermata: 85, nomeFermata: "ROMA | Via Tiburtina Ponte Aniene", latitudine: 41.923705, longitudine: 12.567126 },
                    { idFermata: 84, nomeFermata: "ROMA | Ponte Mammolo (Metro B)", latitudine: 41.920660, longitudine: 12.564683 }
                ]);
            } finally {
                setLoadingFermate(false);
            }
        };

        caricaFermateGlobale();
    }, []); 

    // Sincronizziamo lo stato locale con il context di Cristiano: se cambia l'ID bus dall'esterno, mostriamo la card
    useEffect(() => {
        if (selectedBusId) {
            setMostraCardBus(true);
        }
    }, [selectedBusId]);

    if (loading || loadingFermate) {
        return <p>{t('loading_map')}</p>;
    }

    const visibleBuses = selectedBusId && mostraCardBus
        ? buses.filter(bus => bus.idBus === selectedBusId)
        : buses;
    const selectedBus = buses.find(bus => bus.idBus === selectedBusId);
    const selectedLine = lines.find(line => line.idLinea === selectedLineId);

    const isValidCoordinate = (val) => typeof val === 'number' && !isNaN(val);

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            
            <MapContainer center={MAP_DEFAULT_CENTER} zoom={MAP_DEFAULT_ZOOM} style={{ height: "100%", width: "100%" }}>
                <TileLayer url={MAP_TILE_URL} attribution={MAP_TILE_ATTRIBUTION} />

                <MapController selectedBus={mostraCardBus ? selectedBus : null} />

                {/* TRACCIATO STRADALE */}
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

                {/* FERMATE FISSE SULLA MAPPA */}
                {tutteLeFermate
                    .filter(f => isValidCoordinate(f.latitudine) && isValidCoordinate(f.longitudine))
                    .map((fermata, index) => {
                        const chiaveFermata = `fermata-fissa-${fermata.idFermata || index}`;

                        return (
                            <Marker
                                key={chiaveFermata}
                                position={[fermata.latitudine, fermata.longitudine]}
                                icon={STOP_ICON}
                                eventHandlers={{
                                    click: (e) => {
                                        if (e && e.originalEvent) {
                                            e.originalEvent.stopPropagation();
                                        }
                                        setFermataSelezionata(fermata);
                                        setMostraCardBus(false); // Chiudiamo la card del bus in modo sicuro senza toccare il context
                                    },
                                }}
                            />
                        );
                    })
                }

                {/* MARKER DEI BUS */}
                {visibleBuses
                    .filter(bus => bus.posizione && isValidCoordinate(bus.posizione.latitudine) && isValidCoordinate(bus.posizione.longitudine))
                    .map((bus) => (
                        <DriftMarker
                            key={bus.idBus}
                            position={[bus.posizione.latitudine, bus.posizione.longitudine]}
                            icon={BUS_ICON}
                            duration={DRIFT_INTERVAL_MS}
                            eventHandlers={{
                                click: () => {
                                    changeSelectedBus(bus);
                                    setMostraCardBus(true);
                                    setFermataSelezionata(null); // Chiude la card della fermata se aperta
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

            {/* CARD DETTAGLI BUS (Usa lo stato locale per chiudersi in sicurezza) */}
            {selectedBusId && mostraCardBus && (
                <BusCardDettagli 
                    idBus={selectedBusId} 
                    onClose={() => setMostraCardBus(false)} 
                />
            )}

            {/* CARD DETTAGLI FERMATA */}
            {fermataSelezionata && (
                <FermataCardDettagli 
                    idFermata={fermataSelezionata.idFermata}
                    nomeFermata={fermataSelezionata.nomeFermata}
                    onClose={() => setFermataSelezionata(null)} 
                />
            )}
        </div>
    );
};

export default MapView;