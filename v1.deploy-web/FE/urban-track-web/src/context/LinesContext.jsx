import { useState, useEffect, createContext, useContext } from 'react';
import { useLineeSelection } from '../hooks/useLineeSelection';
import { fetchLinee } from '../services/FetchLinee';
import { coordinateValue } from '../utils/realtime';

const ROUTE_WAYPOINTS_PER_REQUEST = 10;

async function fetchRoadGeometry(waypoints) {
    const uniqueWaypoints = waypoints.filter((point, index, points) =>
        index === 0 || point.lat !== points[index - 1].lat || point.lon !== points[index - 1].lon
    );
    if (uniqueWaypoints.length < 2) {
        return uniqueWaypoints.map(point => [point.lat, point.lon]);
    }
    const coordinates = uniqueWaypoints
        .map(point => `${point.lon},${point.lat}`)
        .join(';');

    try {
        const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
        );
        if (!response.ok) {
            return uniqueWaypoints.map(point => [point.lat, point.lon]);
        }
        const data = await response.json();
        const geometry = data?.code === 'Ok'
            ? data.routes?.[0]?.geometry?.coordinates
            : null;
        const route = Array.isArray(geometry)
            ? geometry
                .filter(coord => Array.isArray(coord) && coord.length >= 2)
                .map(([lon, lat]) => [coordinateValue(lat), coordinateValue(lon)])
                .filter(([lat, lon]) =>
                    lat !== null && lon !== null
                    && lat >= -90 && lat <= 90
                    && lon >= -180 && lon <= 180
                )
            : [];

        if (route.length >= 2) {
            return route;
        }

        if (uniqueWaypoints.length > 2 && data?.code === 'NoRoute') {
            throw Object.assign(new Error('No road route found.'), { code: 'NoRoute' });
        }
        throw new Error('Router returned no valid road geometry.');
    } catch (error) {
        const noRoute = error.code === 'NoRoute' || error.response?.data?.code === 'NoRoute';
        if (!noRoute || uniqueWaypoints.length <= 2) {
            return uniqueWaypoints.map(point => [point.lat, point.lon]);
        }

        const splitAt = Math.floor(uniqueWaypoints.length / 2);
        const firstHalf = await fetchRoadGeometry(uniqueWaypoints.slice(0, splitAt + 1));
        const secondHalf = await fetchRoadGeometry(uniqueWaypoints.slice(splitAt));
        return [...firstHalf, ...secondHalf.slice(1)];
    }
}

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
    const [lineRoute, setLineRoute] = useState({ lineId: null, coordinates: [] });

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
            return;
        }

        let cancelled = false;

        const fetchRoute = async () => {
            const selectedLine = lines.find(line => line.idLinea === selectedLineId);
            if (!selectedLine || !selectedLine.percorso) return;

            const routeSelectedLine = [...selectedLine.percorso]
                .sort((point1, point2) => coordinateValue(point1.ordine) - coordinateValue(point2.ordine))
                .map(point => ({
                    lat: coordinateValue(point?.fermata?.latitudine),
                    lon: coordinateValue(point?.fermata?.longitudine)
                }));
            const validStops = routeSelectedLine.every(point =>
                    point.lat !== null && point.lon !== null
                    && point.lat >= -90 && point.lat <= 90
                    && point.lon >= -180 && point.lon <= 180
                );

            if (routeSelectedLine.length < 2 || !validStops) {
                return;
            }

            try {
                const route = [];
                for (let start = 0; start < routeSelectedLine.length - 1;
                    start += ROUTE_WAYPOINTS_PER_REQUEST - 1) {
                    const waypointChunk = routeSelectedLine.slice(
                        start,
                        start + ROUTE_WAYPOINTS_PER_REQUEST
                    );
                    const segment = await fetchRoadGeometry(waypointChunk);
                    route.push(...(start === 0 ? segment : segment.slice(1)));
                }

                if (!cancelled && route.length >= 2) {
                    setLineRoute({ lineId: selectedLineId, coordinates: route });
                } else if (!cancelled) {
                    console.warn(`No road route returned for line ${selectedLine.codiceLinea}.`);
                }
            } catch (error) {
                if (!cancelled) {
                    console.warn(`Could not load road route for line ${selectedLine.codiceLinea}.`, error);
                }
            }
        };

        fetchRoute();

        return () => {
            cancelled = true;
        };
    }, [selectedLineId, lines]);

    const selectedLineRoute = lineRoute.lineId === selectedLineId
        ? lineRoute.coordinates
        : [];

    return (
        <LinesContext.Provider value={{ lines, loadingLines, changeSelectedLine, selectedLineId, selectedLineRoute }}>
            {children}
        </LinesContext.Provider>
    )
}
