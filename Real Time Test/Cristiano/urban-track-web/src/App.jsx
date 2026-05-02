import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext'
import '@mantine/core/styles.css';

function App() {
  return (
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
  );
}

export default App;