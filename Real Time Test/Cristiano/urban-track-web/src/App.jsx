import { useState } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext';
import { LinesProvider } from './context/LinesContext';
import '@mantine/core/styles.css';

function App() {
  const [splashVisibile, setSplashVisibile] = useState(true);
  const [sezioneAttiva, setSezioneAttiva] = useState('simulatore');

  const renderContenutoPrincipale = () => (
    <>
      <div style={{ display: sezioneAttiva === 'mappa' ? 'block' : 'none', height: '100%' }}>
        <MapView />
      </div>
      {sezioneAttiva === 'flotta' && <FleetGallery />}
      {sezioneAttiva === 'simulatore' && (
        <HomeSimulatore onVaiAllaMappa={() => setSezioneAttiva('mappa')} />
      )}
    </>
  );

  return (
    <LinesProvider>
      <BusProvider>
        <MantineProvider defaultColorScheme="light">
          <AppLayout
            sezioneAttiva={sezioneAttiva}
            onCambiaSezione={setSezioneAttiva}
            navbarContent={<FleetSidebar />}
            mainContent={renderContenutoPrincipale()}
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