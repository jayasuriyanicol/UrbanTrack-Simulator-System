import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext'
import { LinesProvider } from './context/LinesContext'
import '@mantine/core/styles.css';

function App() {
  return (
    <LinesProvider>
      <BusProvider>
        <MantineProvider defaultColorScheme="light">
          <AppLayout
            navbarContent={
              <FleetSidebar />
            }
            mainContent={
              <MapView />
            }
          />
        </MantineProvider>
      </BusProvider>
    </LinesProvider>
  );
}

export default App;