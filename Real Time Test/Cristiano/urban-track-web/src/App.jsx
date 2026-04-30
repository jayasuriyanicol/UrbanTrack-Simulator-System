import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { usePollingDettagliBus } from './hooks/usePollingDettagliBus';
import { REFRESH_INTERVAL_MS } from './constants/appConstants';
import MapView from './components/MapView';
import './i18n';

function App() {
  const { t } = useTranslation();

  const { buses } = usePollingDettagliBus(REFRESH_INTERVAL_MS);

  return (
    <div className="app-container">
      <MapView buses={buses} />
    </div>
  );
}

export default App;