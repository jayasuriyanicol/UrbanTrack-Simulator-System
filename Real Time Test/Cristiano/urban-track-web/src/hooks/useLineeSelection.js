import { useState } from 'react';

export function useLineeSelection() {
    const [selectedLine, setSelectedLineId] = useState(null);

    const changeSelectedLine = (line) => {
        setSelectedLineId(prev => prev === line.idLinea ? null : line.idLinea);
    }

    return { selectedLine, changeSelectedLine };
}