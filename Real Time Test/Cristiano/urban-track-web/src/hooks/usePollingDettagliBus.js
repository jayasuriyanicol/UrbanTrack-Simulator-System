import { useState, useEffect } from 'react';
import { fetchBuses } from '../services/FetchDettagliBus';
import { REFRESH_INTERVAL_MS } from '../constants/appConstants';

// ! DEPRECATED: useBusWebSocket should be used instead of this hook for real-time updates.
export function usePollingDettagliBus(intervalMs = REFRESH_INTERVAL_MS) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const update = async () => {
      const data = await fetchBuses();
      setBuses(data);
      setLoading(false);
    };

    update();
    const fetchingDataInterval = setInterval(update, intervalMs);
    return () => clearInterval(fetchingDataInterval);
  }, [intervalMs]);

  return { buses, loading };
}