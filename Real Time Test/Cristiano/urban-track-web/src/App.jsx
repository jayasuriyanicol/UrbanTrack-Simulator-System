import { usePollingDettagliBus } from './hooks/usePollingDettagliBus';
import { REFRESH_INTERVAL_MS } from './constants/appConstants';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

function App() {
  const { buses, loading } = usePollingDettagliBus(REFRESH_INTERVAL_MS);

  return (
    <MantineProvider defaultColorScheme="light">
      <AppLayout
        busCount={buses.length}
        mainContent={
          <MapView buses={buses} />
        }
      />
    </MantineProvider>
  );
}

export default App;