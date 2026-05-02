import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useLineeSelection } from '../hooks/useLineeSelection';
import { fetchLinee } from '../services/FetchLinee';

export const LinesContext = createContext({
    lines: [],
    loadingLines: true,
    changeSelectedLine: () => { },
    selectedLineId: null
});

export const useLines = () => { return useContext(LinesContext) };

export const LinesProvider = ({ children }) => {
    const [lines, setLines] = useState([]);
    const [loadingLines, setLoadingLines] = useState(true);
    const { selectedLineId, changeSelectedLine } = useLineeSelection();

    const fetchInitialData = async () => {
        setLoadingLines(true);
        const data = await fetchLinee();
        setLines(data);
        setLoadingLines(false);
    }

    useEffect(() => {
        fetchInitialData();
    }, []);

    return (
        <LinesContext.Provider value={{ lines, loadingLines, changeSelectedLine, selectedLineId }}>
            {children}
        </LinesContext.Provider>
    )
}