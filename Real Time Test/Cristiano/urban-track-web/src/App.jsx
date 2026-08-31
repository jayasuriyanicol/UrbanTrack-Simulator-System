import { useState } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import SimulatorInfo from './components/SimulatorInfo';
import { MantineProvider } from '@mantine/core';
import { BusProvider } from './context/BusContext'
import { LinesProvider } from './context/LinesContext'
import '@mantine/core/styles.css';

function App() {
  // ? Mostra lo splash all'apertura dell'app, come una vera app mobile
  const [splashVisibile, setSplashVisibile] = useState(true);

  // ? Sezione attualmente selezionata tramite le tab in alto: 'mappa' | 'flotta' | 'simulatore'
  const [sezioneAttiva, setSezioneAttiva] = useState('mappa');

  // ? Sceglie quale contenuto mostrare nell'area principale in base alla sezione selezionata.
  //   MapView resta sempre montata (solo nascosta) per non perdere lo stato/i socket quando si
  //   passa da una sezione all'altra e si torna sulla Mappa.
  const renderContenutoPrincipale = () => (
    <>
      <div style={{ display: sezioneAttiva === 'mappa' ? 'block' : 'none', height: '100%' }}>
        <MapView />
      </div>
      {sezioneAttiva === 'flotta' && <FleetGallery />}
      {sezioneAttiva === 'simulatore' && <SimulatorInfo />}
    </>
  );

  return (
    <LinesProvider>
      <BusProvider>
        <MantineProvider defaultColorScheme="light">
          <AppLayout
            sezioneAttiva={sezioneAttiva}
            onCambiaSezione={setSezioneAttiva}
            navbarContent={
              <FleetSidebar />
            }
            mainContent={
              renderContenutoPrincipale()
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