import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchBusPositions } from './services/Polling';
import { REFRESH_INTERVAL_MS } from './constants/appConstants';
import MapView from './components/MapView';
import './i18n';

function App() {
  const { t } = useTranslation();
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    const updateFleet = async () => {
      const data = await fetchBusPositions();
      setBuses(data);
    };
    updateFleet();

    const interval = setInterval(updateFleet, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <MapView buses={buses} />
    </div>
  );
}

export default App;