import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';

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
        } else {
            map.panTo([latitudine, longitudine]);
        }
    }, [selectedBus, map]);

    return null;
};

export default MapController;
