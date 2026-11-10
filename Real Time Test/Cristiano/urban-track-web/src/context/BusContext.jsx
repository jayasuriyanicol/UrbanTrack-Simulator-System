import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useBusWebSocket } from '../hooks/useBusWebSocket';
import axios from 'axios';

const timestampPosizione = posizione => {
    const timestamp = posizione?.received ? new Date(posizione.received).getTime() : 0;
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
    selezionaCorsa: () => { }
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

    // *Refresh from the API as a fallback so map positions stay live if the socket drops updates.
    useEffect(() => {
        let attivo = true;
        let richiestaInCorso = false;

        const fetchBuses = async () => {
            if (richiestaInCorso) return;
            richiestaInCorso = true;
            try {
                const res = await axios.get('http://localhost:8080/api/bus');
                if (!attivo) return;
                setBuses(previous => {
                    const ricevuti = Array.isArray(res.data) ? res.data : [];
                    const perId = new Map(previous.map(bus => [bus.idBus, bus]));
                    ricevuti.forEach(bus => perId.set(bus.idBus, unisciBus(perId.get(bus.idBus), bus)));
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
    }, []);

    // ?Update a single bus in the state when a message is received from the WebSocket
    const aggiornaBusSingolo = useCallback((busAggiornato) => {
        setPositionHistory(previous => aggiungiPosizioniStoriche(previous, busAggiornato));
        setBuses(prevBuses => {
            const idx = prevBuses.findIndex(b => b.idBus === busAggiornato.idBus);
            if (idx === -1) {
                return [...prevBuses, busAggiornato];
            }
            const copia = [...prevBuses];
            copia[idx] = unisciBus(copia[idx], busAggiornato);
            return copia;
        });
    }, []);

    useBusWebSocket(aggiornaBusSingolo);

    // *Selection of a bus and fetching its itinerary
    const selezionaCorsa = useCallback(async (busOrId) => {

        // ? Determine the bus ID based on whether the input is an object or a direct ID
        const idBus = typeof busOrId === 'object' ? (busOrId?.idBus || busOrId?.id) : busOrId;
        if (!idBus) return;

        setSelectedBusId(idBus);
        if (typeof busOrId === 'object') {
            setCorsaSelezionata(busOrId);
        }

        setLoadingItinerario(true);

        try {
            const res = await axios.get(`http://localhost:8080/api/bus/${idBus}/dettagli`);
            const fermate = res.data.linea?.fermate || res.data.fermate || [];
            setItinerarioCorsa(Array.isArray(fermate) ? fermate : []);
        } catch (err) {
            console.error("Errore nel recupero dell'itinerario della corsa:", err);
            setItinerarioCorsa([]);
        } finally {
            setLoadingItinerario(false);
        }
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
            selezionaCorsa 
        }}>
            {children}
        </BusContext.Provider>
    );
};