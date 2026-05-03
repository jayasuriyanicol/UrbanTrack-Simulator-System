import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { useLineeSelection } from '../hooks/useLineeSelection';
import { fetchLinee } from '../services/FetchLinee';
import axios from 'axios';

export const LinesContext = createContext({
    lines: [],
    loadingLines: true,
    changeSelectedLine: () => { },
    selectedLineId: null,
    selectedLineRoute: []
});

export const useLines = () => { return useContext(LinesContext) };

export const LinesProvider = ({ children }) => {
    const [lines, setLines] = useState([]);
    const [loadingLines, setLoadingLines] = useState(true);
    const { selectedLineId, changeSelectedLine } = useLineeSelection();
    const [selectedLineRoute, setSelectedLineRoute] = useState([]);

    const fetchInitialData = async () => {
        setLoadingLines(true);
        const data = await fetchLinee();
        setLines(data);
        setLoadingLines(false);
    }

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedLineId == null || lines.length === 0) {
            setSelectedLineRoute([]);
            return;
        }

        const fetchRoute = async () => {
            const selectedLine = lines.find(line => line.idLinea === selectedLineId);
            if (!selectedLine || !selectedLine.percorso) return;

            const routeSelectedLine = [...selectedLine?.percorso].sort((point1, point2) => point1.ordine - point2.ordine);

            if (routeSelectedLine.length < 2) {
                setSelectedLineRoute([]);
                return;
            }

            let routeOSRM = routeSelectedLine
                .map(point => `${point.fermata.longitudine},${point.fermata.latitudine}`)
                .join(';');
           try {
                const response = await axios.get(`https://router.project-osrm.org/route/v1/driving/${routeOSRM}?overview=full&geometries=geojson`);
                const coordinates = response.data.routes[0].geometry.coordinates;
                const invertedCoordinates = coordinates.map(coord => [coord[1], coord[0]]);
                
                setSelectedLineRoute(invertedCoordinates);
            } catch (error) {
                setSelectedLineRoute(routeSelectedLine.map(point => [
                point.fermata.latitudine,
                point.fermata.longitudine
            ]));
            }
        }
        fetchRoute();
    }, [selectedLineId, lines]);

    return (
        <LinesContext.Provider value={{ lines, loadingLines, changeSelectedLine, selectedLineId, selectedLineRoute }}>
            {children}
        </LinesContext.Provider>
    )
}