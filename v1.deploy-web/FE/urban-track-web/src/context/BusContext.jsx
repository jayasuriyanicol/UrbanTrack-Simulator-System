import { useState, useEffect, createContext, useContext, useCallback, useRef } from 'react';
import { useBusWebSocket } from '../hooks/useBusWebSocket';
import axios from 'axios';
import { API_BUS_URL } from '../constants/appConstants';
import { receivedTime } from '../utils/realtime';

const timestampPosizione = posizione => {
    const timestamp = receivedTime(posizione?.received);
    return Number.isFinite(timestamp) ? timestamp : 0;
};

const unisciBus = (precedente, aggiornato) => {
    if (!precedente) return aggiornato;
    const posizione = timestampPosizione(precedente.posizione) > timestampPosizione(aggiornato.posizione)
        ? precedente.posizione
        : aggiornato.posizione || precedente.posizione;
    return { ...precedente, ...aggiornato, posizione };
};

const aggiungiPosizioniStoriche = (storico, bus) => {
    const posizione = bus?.posizione;
    if (!bus?.idBus || !posizione?.received) return storico;

    const precedenti = storico[bus.idBus] || [];
    if (precedenti.some(item => item.received === posizione.received)) return storico;

    const ultimaPosizione = precedenti.at(-1);
    const nuovaCorsa = posizione.statoServizio?.toUpperCase() === 'TRAGITTO'
        && ultimaPosizione
        && (ultimaPosizione.statoServizio?.toUpperCase() !== 'TRAGITTO'
            || (posizione.idLineaAttiva && ultimaPosizione.idLineaAttiva
                && String(posizione.idLineaAttiva) !== String(ultimaPosizione.idLineaAttiva)));
    const aggiornate = [...(nuovaCorsa ? [] : precedenti), posizione]
        .sort((a, b) => timestampPosizione(a) - timestampPosizione(b))
        .slice(-500);

    return { ...storico, [bus.idBus]: aggiornate };
};

export const BusContext = createContext({
    buses: [],
    positionHistory: {},
    loading: true,
    selectedBusId: null,
    corsaSelezionata: null,
    itinerarioCorsa: [],
    loadingItinerario: false,
    changeSelectedBus: () => { },
    clearSelectedBus: () => { },
    selezionaCorsa: () => { },
    setCrowdLevel: () => { }
});

export const useBus = () => useContext(BusContext);

export const BusProvider = ({ children }) => {
    const [buses, setBuses] = useState([]);
    const [positionHistory, setPositionHistory] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedBusId, setSelectedBusId] = useState(null);
    const [corsaSelezionata, setCorsaSelezionata] = useState(null);
    const [itinerarioCorsa, setItinerarioCorsa] = useState([]);
    const [loadingItinerario, setLoadingItinerario] = useState(false);
    const [, setCrowdOverrides] = useState({});
    const crowdOverridesRef = useRef({});
    const selectionRequestRef = useRef(0);

    const applicaAffollamento = useCallback((bus, overrides = crowdOverridesRef.current) => {
        const livello = overrides[bus?.idBus];
        if (!livello || !bus?.posizione) return bus;
        const capienza = Number(bus.capienzaMassima || bus.posizione.capienzaMassima || 90);
        const passeggeriCorrenti = livello === 'rosso'
            ? Math.ceil(capienza * 0.9)
            : livello === 'giallo'
                ? Math.ceil(capienza * 0.65)
                : Math.ceil(capienza * 0.2);
        return { ...bus, posizione: { ...bus.posizione, passeggeriCorrenti } };
    }, []);

    const setCrowdLevel = useCallback((busIds, livello) => {
        const ids = new Set((Array.isArray(busIds) ? busIds : [busIds]).map(Number));
        crowdOverridesRef.current = { ...crowdOverridesRef.current };
        ids.forEach(id => { crowdOverridesRef.current[id] = livello; });
        setCrowdOverrides(previous => {
            const next = { ...previous };
            ids.forEach(id => { next[id] = livello; });
            return next;
        });
        setBuses(previous => previous.map(bus => ids.has(Number(bus.idBus))
            ? applicaAffollamento(bus, { [bus.idBus]: livello })
            : bus));
    }, [applicaAffollamento]);

    // *Refresh from the API as a fallback so map positions stay live if the socket drops updates.
    useEffect(() => {
        let attivo = true;
        let richiestaInCorso = false;

        const fetchBuses = async () => {
            if (richiestaInCorso) return;
            richiestaInCorso = true;
            try {
                const res = await axios.get(API_BUS_URL);
                if (!attivo) return;
                setBuses(previous => {
                    const ricevuti = Array.isArray(res.data) ? res.data : [];
                    const perId = new Map(previous.map(bus => [bus.idBus, bus]));
                    ricevuti.forEach(bus => {
                        const aggiornato = unisciBus(perId.get(bus.idBus), bus);
                        perId.set(bus.idBus, applicaAffollamento(aggiornato));
                    });
                    return [...perId.values()];
                });
                setPositionHistory(previous => (Array.isArray(res.data) ? res.data : [])
                    .reduce(aggiungiPosizioniStoriche, previous));
            } catch (err) {
                console.error("Errore nel recupero della lista dei bus:", err);
            } finally {
                richiestaInCorso = false;
                if (attivo) setLoading(false);
            }
        };

        fetchBuses();
        const timer = setInterval(fetchBuses, 3000);
        return () => {
            attivo = false;
            clearInterval(timer);
        };
    }, [applicaAffollamento]);

    // ?Update a single bus in the state when a message is received from the WebSocket
    const aggiornaBusSingolo = useCallback((busAggiornato) => {
        setPositionHistory(previous => aggiungiPosizioniStoriche(previous, busAggiornato));
        setBuses(prevBuses => {
            const idx = prevBuses.findIndex(b => b.idBus === busAggiornato.idBus);
            if (idx === -1) {
                return [...prevBuses, busAggiornato];
            }
            const copia = [...prevBuses];
            copia[idx] = applicaAffollamento(unisciBus(copia[idx], busAggiornato));
            return copia;
        });
    }, [applicaAffollamento]);

    useBusWebSocket(aggiornaBusSingolo);

    // *Selection of a bus and fetching its itinerary
    const selezionaCorsa = useCallback(async (busOrId) => {
        const rawId = typeof busOrId === 'object' ? (busOrId?.idBus ?? busOrId?.id) : busOrId;
        const idBus = Number(rawId);
        if (!Number.isFinite(idBus)) return;
        const requestId = ++selectionRequestRef.current;

        setSelectedBusId(idBus);
        setCorsaSelezionata(typeof busOrId === 'object' ? busOrId : null);
        setItinerarioCorsa([]);

        setLoadingItinerario(true);

        try {
            const res = await axios.get(`${API_BUS_URL}/${idBus}/dettagli`);
            if (requestId !== selectionRequestRef.current) return;
            const fermate = res.data.linea?.fermate || res.data.fermate || [];
            setItinerarioCorsa(Array.isArray(fermate) ? fermate : []);
        } catch (err) {
            if (requestId !== selectionRequestRef.current) return;
            console.error("Errore nel recupero dell'itinerario della corsa:", err);
            setItinerarioCorsa([]);
        } finally {
            if (requestId === selectionRequestRef.current) {
                setLoadingItinerario(false);
            }
        }
    }, []);

    const clearSelectedBus = useCallback(() => {
        selectionRequestRef.current += 1;
        setSelectedBusId(null);
        setCorsaSelezionata(null);
        setItinerarioCorsa([]);
        setLoadingItinerario(false);
    }, []);

    return (
        <BusContext.Provider value={{ 
            buses,
            positionHistory,
            loading,
            selectedBusId,
            corsaSelezionata, 
            itinerarioCorsa, 
            loadingItinerario, 
            changeSelectedBus: selezionaCorsa,
            clearSelectedBus,
            selezionaCorsa,
            setCrowdLevel
        }}>
            {children}
        </BusContext.Provider>
    );
};