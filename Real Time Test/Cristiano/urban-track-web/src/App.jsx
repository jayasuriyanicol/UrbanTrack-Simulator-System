import { useState } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext'
import { LinesProvider } from './context/LinesContext'
import '@mantine/core/styles.css';

function App() {
  // ? Mostra lo splash all'apertura dell'app, come una vera app mobile
  const [splashVisibile, setSplashVisibile] = useState(true);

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
          {splashVisibile && (
            <SplashScreen onFinished={() => setSplashVisibile(false)} />
          )}
        </MantineProvider>
      </BusProvider>
    </LinesProvider>
  );
}

export default App;