import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { DRIFT_INTERVAL_MS } from '../constants/appConstants';

const MapController = ({ selectedBus }) => {
    const map = useMap();
    const lastSelectedId = useRef(null);
    
    useEffect(() => {
        const contenitoreMappa = map.getContainer();
        const resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
        });
        resizeObserver.observe(contenitoreMappa);
        return () => resizeObserver.disconnect();
    }, [map]);

    useEffect(() => {
       
       // *Managed the fact if the bus is FUORI SERVIZIO check the attributes and show the details in the card
        if (
            !selectedBus || 
            !selectedBus.posizione || 
            selectedBus.posizione.latitudine === null || 
            selectedBus.posizione.longitudine === null ||
            selectedBus.posizione.latitudine === undefined || 
            selectedBus.posizione.longitudine === undefined
        ) {
            return; 
        }

        const { latitudine, longitudine } = selectedBus.posizione;

        if (selectedBus.idBus !== lastSelectedId.current) {
            map.flyTo([latitudine, longitudine], 16);
            lastSelectedId.current = selectedBus.idBus;
            return;
        }

        const timer = setTimeout(() => {
            map.panTo([latitudine, longitudine], {
                animated: true,
                duration: DRIFT_INTERVAL_MS / 1000,
                noMoveStart: true,
                easeLinearity: 1.0
            });
        }, 0);

        return () => clearTimeout(timer);
    }, [selectedBus, map]);

    return null;
};

export default MapController;