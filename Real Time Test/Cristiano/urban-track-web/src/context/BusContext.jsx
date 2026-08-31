import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useBusWebSocket } from '../hooks/useBusWebSocket';
import axios from 'axios';

export const BusContext = createContext({
    buses: [],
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
    const [loading, setLoading] = useState(true);
    const [selectedBusId, setSelectedBusId] = useState(null);
    const [corsaSelezionata, setCorsaSelezionata] = useState(null);
    const [itinerarioCorsa, setItinerarioCorsa] = useState([]);
    const [loadingItinerario, setLoadingItinerario] = useState(false);

    // *Fetching the list of buses from the backend API on component mount
    useEffect(() => {
        const fetchBuses = async () => {
            try {
                setLoading(true);
                const res = await axios.get('http://localhost:8080/api/bus');
                setBuses(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error("Errore nel recupero della lista dei bus:", err);
                setBuses([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBuses();
    }, []);

    // ?Update a single bus in the state when a message is received from the WebSocket
    const aggiornaBusSingolo = useCallback((busAggiornato) => {
        setBuses(prevBuses => {
            const idx = prevBuses.findIndex(b => b.idBus === busAggiornato.idBus);
            if (idx === -1) {
                return [...prevBuses, busAggiornato];
            }
            const copia = [...prevBuses];
            copia[idx] = busAggiornato;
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