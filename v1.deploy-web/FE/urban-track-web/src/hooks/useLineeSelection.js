import { useState } from 'react';

export function useLineeSelection() {
    const [selectedLineId, setSelectedLineId] = useState(null);

    const changeSelectedLine = (line) => {
        setSelectedLineId(prev => prev === line.idLinea ? null : line.idLinea);
    }

    return { selectedLineId, changeSelectedLine };
}