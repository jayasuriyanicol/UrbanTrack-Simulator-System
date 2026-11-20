import { useState } from 'react';

export function useBusSelection() {
    const [selectedBusId, setSelectedBusId] = useState(null);

    const changeSelectedBus = (bus) => {
        setSelectedBusId(prev => prev === bus.idBus ? null : bus.idBus);
    }

    return { selectedBusId, changeSelectedBus };
}