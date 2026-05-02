import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useBusSelection } from '../hooks/useBusSelection';
import { useBusWebSocket } from '../hooks/useBusWebSocket';
import { fetchBuses } from '../services/FetchDettagliBus';

export const BusContext = createContext({
    buses: [],
    loading: true,
    selectedBusId: null,
    changeSelectedBus: () => { }
});

export const useBus = () => { return useContext(BusContext) };

export const BusProvider = ({ children }) => {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const { selectedBusId, changeSelectedBus } = useBusSelection();

    const fetchInitialData = async () => {
        setLoading(true);
        const data = await fetchBuses();
        setBuses(data);
        setLoading(false);
    }

    useEffect(() => {
        fetchInitialData();
    }, []);

    const onMessageReceived = useCallback((data) => {
        setBuses((prevBuses) => {
            const changedBusIndex = prevBuses.findIndex(bus => bus.idBus === data.idBus);
            if (changedBusIndex !== -1) {
                const updatedBuses = [...prevBuses];
                updatedBuses[changedBusIndex] = { ...updatedBuses[changedBusIndex], ...data };
                return updatedBuses;
            }
            return [...prevBuses, data];
        });
    }, []);
    useBusWebSocket(onMessageReceived);

    return (
        <BusContext.Provider value={{ buses, loading, selectedBusId, changeSelectedBus }}>
            {children}
        </BusContext.Provider>
    )
}