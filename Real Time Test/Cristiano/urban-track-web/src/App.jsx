import { usePollingDettagliBus } from './hooks/usePollingDettagliBus';
import { useBusSelection } from './hooks/useBusSelection';
import { REFRESH_INTERVAL_MS } from './constants/appConstants';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import BusList from './components/BusList';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

function App() {
  const { buses, loading } = usePollingDettagliBus(REFRESH_INTERVAL_MS);
  const { selectedBusId, changeSelectedBus } = useBusSelection();

  return (
    <MantineProvider defaultColorScheme="light">
      <AppLayout
        busCount={buses.length}
        navbarContent={
          <BusList buses={buses} loading={loading} selectedBusId={selectedBusId} changeSelectedBus={changeSelectedBus} />
        }
        mainContent={
          <MapView buses={buses} loading={loading} selectedBusId={selectedBusId} changeSelectedBus={changeSelectedBus} />
        }
      />
    </MantineProvider>
  );
}

export default App;