import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { DRIFT_INTERVAL_MS } from '../constants/appConstants';

const MapController = ({ selectedBus }) => {
    const map = useMap();
    const lastSelectedId = useRef(null);

    useEffect(() => {
        if (!selectedBus || !selectedBus.posizione) {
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