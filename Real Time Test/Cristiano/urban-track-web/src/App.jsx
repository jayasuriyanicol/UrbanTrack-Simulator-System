import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import BusList from './components/BusList';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext'
import '@mantine/core/styles.css';

function App() {
  return (
    <BusProvider>
      <MantineProvider defaultColorScheme="light">
        <AppLayout
          navbarContent={
            <BusList />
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