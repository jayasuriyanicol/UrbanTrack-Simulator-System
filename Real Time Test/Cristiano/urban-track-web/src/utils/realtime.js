export function coordinateValue(value) {
    const raw = value && typeof value === 'object'
        ? value.value ?? value.valore ?? value.coordinata
        : value;
    if (raw === null || raw === undefined || raw === '') return null;
    const coordinate = Number(raw);
    return Number.isFinite(coordinate) ? coordinate : null;
}

export function getOrderedStops(line) {
    const percorso = line?.percorso || line?.percorsoLinea || line?.fermate || [];

    return percorso
        .map((item, index) => {
            const fermata = item?.fermata || item;
            return {
                id: fermata?.idFermata ?? item?.idPercorso ?? index,
                nome: fermata?.nomeFermata || fermata?.nome || `Fermata ${index + 1}`,
                latitudine: coordinateValue(fermata?.latitudine),
                longitudine: coordinateValue(fermata?.longitudine),
                ordine: Number(item?.ordineFermata ?? item?.ordine ?? item?.progressivo ?? index)
            };
        })
        .sort((a, b) => a.ordine - b.ordine);
}

export function isGpsFresh(position, now = Date.now()) {
    if (!position?.received) return false;
    const received = new Date(position.received).getTime();
    return Number.isFinite(received) && now - received <= 90000 && received - now <= 30000;
}

export function latestPosition(first, second) {
    if (!first) return second;
    if (!second) return first;
    const firstTime = first.received ? new Date(first.received).getTime() : 0;
    const secondTime = second.received ? new Date(second.received).getTime() : 0;
    return (Number.isFinite(firstTime) ? firstTime : 0) >= (Number.isFinite(secondTime) ? secondTime : 0)
        ? first
        : second;
}

export function getCurrentTrip(trips = [], now = Date.now()) {
    return trips.find((trip) => {
        const start = trip?.oraInizio ? new Date(trip.oraInizio).getTime() : NaN;
        const end = trip?.oraFine ? new Date(trip.oraFine).getTime() : NaN;
        return Number.isFinite(start) && Number.isFinite(end) && start <= now && now <= end;
    }) || null;
}

function distanceMeters(a, b) {
    const radius = 6371000;
    const lat1 = a.latitudine * Math.PI / 180;
    const lat2 = b.latitudine * Math.PI / 180;
    const dLat = lat2 - lat1;
    const dLon = (b.longitudine - a.longitudine) * Math.PI / 180;
    const haversine = Math.sin(dLat / 2) ** 2
        + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return radius * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function projectPositionOnRoute(position, stops, previousDistance = 0) {
    const latitudine = coordinateValue(position?.latitudine);
    const longitudine = coordinateValue(position?.longitudine);
    if (latitudine === null || longitudine === null || stops.length < 2) return null;

    const validStops = stops.every(stop => stop.latitudine !== null && stop.longitudine !== null);
    if (!validStops) return null;

    const cumulative = [0];
    for (let i = 1; i < stops.length; i += 1) {
        cumulative.push(cumulative[i - 1] + distanceMeters(stops[i - 1], stops[i]));
    }

    const latitudeRadians = latitudine * Math.PI / 180;
    const metersPerLongitude = 111320 * Math.cos(latitudeRadians);
    const busX = 0;
    const busY = 0;
    let best = null;

    for (let i = 0; i < stops.length - 1; i += 1) {
        const start = {
            x: (stops[i].longitudine - longitudine) * metersPerLongitude,
            y: (stops[i].latitudine - latitudine) * 110540
        };
        const end = {
            x: (stops[i + 1].longitudine - longitudine) * metersPerLongitude,
            y: (stops[i + 1].latitudine - latitudine) * 110540
        };
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const lengthSquared = dx * dx + dy * dy;
        const rawFraction = lengthSquared === 0
            ? 0
            : ((busX - start.x) * dx + (busY - start.y) * dy) / lengthSquared;
        const fraction = i === 0 && rawFraction < 0
            ? rawFraction
            : i === stops.length - 2 && rawFraction > 1
                ? rawFraction
                : Math.max(0, Math.min(1, rawFraction));
        const projectedX = start.x + fraction * dx;
        const projectedY = start.y + fraction * dy;
        const routeDistance = cumulative[i] + distanceMeters(stops[i], stops[i + 1]) * fraction;
        const crossTrackDistance = Math.hypot(projectedX, projectedY);

        if (!best || crossTrackDistance < best.crossTrackDistance) {
            best = { segmentIndex: i, fraction, routeDistance, crossTrackDistance, cumulative };
        }
    }

    if (!best) return null;
    const routeDistance = Math.max(previousDistance, best.routeDistance);
    const segmentIndex = routeDistance >= cumulative[cumulative.length - 1]
        ? stops.length - 2
        : Math.max(0, cumulative.findIndex((_, index) =>
            index < stops.length - 1 && routeDistance <= cumulative[index + 1]
        ));
    const segmentLength = cumulative[segmentIndex + 1] - cumulative[segmentIndex];
    const distanceToNextStop = distanceMeters(
        { latitudine, longitudine },
        stops[segmentIndex + 1]
    );

    return {
        ...best,
        segmentIndex,
        routeDistance,
        fraction: segmentLength > 0 ? (routeDistance - cumulative[segmentIndex]) / segmentLength : 0,
        currentStopIndex: routeDistance - cumulative[segmentIndex + 1] >= 30 || distanceToNextStop <= 30
            ? segmentIndex + 1
            : segmentIndex
    };
}

export function getStopPassageTime(positionHistory, stops, stopIndex) {
    if (!Array.isArray(positionHistory) || stopIndex < 0 || stopIndex >= stops.length - 1) return null;

    let previousDistance = 0;
    for (const position of positionHistory) {
        const projection = projectPositionOnRoute(position, stops, previousDistance);
        if (!projection) continue;

        previousDistance = projection.routeDistance;
        if (projection.routeDistance > projection.cumulative[stopIndex] + 30) {
            return position.received || null;
        }
    }

    return null;
}

export function estimateArrival(position, stops, stopIndex, projection) {
    if (!projection || !stops[stopIndex]) return null;

    const stop = stops[stopIndex];
    const busLat = coordinateValue(position?.latitudine);
    const busLon = coordinateValue(position?.longitudine);
    const distanceToStop = busLat === null || busLon === null
        ? Infinity
        : distanceMeters(
            { latitudine: busLat, longitudine: busLon },
            { latitudine: stop.latitudine, longitudine: stop.longitudine }
        );
    const routeDistance = projection.cumulative[stopIndex] - projection.routeDistance;
    const atStop = distanceToStop <= 35;

    if (routeDistance < -30) return { passed: true, atStop: false, minutes: null };
    if (atStop) return { passed: false, atStop: true, minutes: 0 };

    const speed = coordinateValue(position?.velocitaMezzo);
    if (speed === null || speed <= 2) {
        return { passed: false, atStop: false, minutes: null, stopped: true };
    }

    return {
        passed: false,
        atStop: false,
        minutes: Math.max(1, Math.ceil(Math.max(0, routeDistance) / (speed / 3.6) / 60))
    };
}
