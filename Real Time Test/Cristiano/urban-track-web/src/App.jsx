import { useState, useEffect } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title, Drawer, Button, Group, Badge } from '@mantine/core';
import { BusProvider } from './context/BusContext';
import { LinesProvider } from './context/LinesContext';
import logoNavy from './assets/logo-bus/urbantrack-logo-navy.png';
import '@mantine/core/styles.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState(''); 
  const [loginModalOpened, setLoginModalOpened] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [splashVisibile, setSplashVisibile] = useState(true);
  const [sezioneAttiva, setSezioneAttiva] = useState('simulatore');
  
  // TODO: Control Panel State, need impl
  const [pannelloOperativoAperto, setPannelloOperativoAperto] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const email = localStorage.getItem('user_email');
    const name = localStorage.getItem('user_name'); 
    
    if (token) {
      setIsAuthenticated(true);
      setUserEmail(email || '');
      setUserName(name || ''); 
    }

    // ?RE-DIRECT: if the user is already authenticated and tries to access the login page, redirect them to the main page 
    if (window.location.pathname.includes('/reset-password')) {
      setLoginModalOpened(true);
    }
  }, []);

  const handleLogout = () => {
    setIsLoggingOut(true);
    
    setTimeout(() => {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_name');
      setIsAuthenticated(false);
      setUserEmail('');
      setUserName(''); 
      setIsLoggingOut(false);
    }, 1800);
  };

  // *PANEL CONTROL HANDLER: Opens the operational control panel after switching to the map section
  const handleApriPannello = () => {
    setSezioneAttiva('mappa');
    setTimeout(() => {
      setPannelloOperativoAperto(true);
    }, 300);
  };

  const renderContenutoPrincipale = () => (
    <>
      <div style={{ display: sezioneAttiva === 'mappa' ? 'block' : 'none', height: '100%' }}>
        <MapView />
      </div>
      {sezioneAttiva === 'flotta' && <FleetGallery />}
      {sezioneAttiva === 'simulatore' && (
        <HomeSimulatore 
          onVaiAllaMappa={() => setSezioneAttiva('mappa')} 
          isLoggedIn={isAuthenticated}
          userName={userName}
          onApriPannello={handleApriPannello}
        />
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
            authProps={{
              isAuthenticated,
              userEmail,
              userName, 
              onOpenLogin: () => setLoginModalOpened(true),
              onLogout: handleLogout
            }}
          />

          <Modal 
            opened={loginModalOpened} 
            onClose={() => setLoginModalOpened(false)} 
            centered
            zIndex={99999}
            overlayProps={{
              backgroundOpacity: 0.7,
              color: '#000000',
              blur: 5
            }}
            styles={{
              content: { backgroundColor: '#ffffff', opacity: 1, backdropFilter: 'none' },
              body: { backgroundColor: '#ffffff', opacity: 1 }
            }}
          >
            <Login onLoginSuccess={(token, email, name) => { 
              setIsAuthenticated(true);
              setUserEmail(email);
              setUserName(name || ''); 
              setLoginModalOpened(false);
            }} />
          </Modal>

         {/* EXIT MODAL */}
          <Modal
            opened={isLoggingOut}
            onClose={() => {}}
            withCloseButton={false}
            centered
            zIndex={99999}
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff', opacity: 1, backdropFilter: 'none' },
              body: { backgroundColor: '#ffffff', opacity: 1 }
            }}
          >
            <Paper p="xl" radius="md" style={{ backgroundColor: '#ffffff', textAlign: 'center' }}>
              <Stack align="center" spacing="md" py="md">
                <img 
                  src={logoNavy} 
                  alt="UrbanTrack" 
                  style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} 
                />
                
                <div style={{
                  width: '44px', height: '44px', borderRadius: '50%',
                  backgroundColor: '#f1f3f5', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: '#002147', fontSize: '20px', fontWeight: 'bold'
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </div>

                <Stack align="center" spacing={4} mt="sm">
                  <Title order={4} c="#002147" fw={600}>
                    Arrivederci{userName ? `, ${userName}` : ''}!
                  </Title>
                  <Text size="xs" c="dimmed" ta="center">
                    Disconnessione dal pannello operativo avvenuta con SUCCESSO.
                  </Text>
                </Stack>
                
                <Loader color="#002147" size="sm" type="dots" mt="xs" />
              </Stack>
            </Paper>
          </Modal>

          {/*TODO: Operational Control Panel*/}
          <Drawer
            opened={pannelloOperativoAperto}
            onClose={() => setPannelloOperativoAperto(false)}
            position="right"
            title={
              <Group spacing="xs">
                <Title order={4} c="#002147">Control Room</Title>
                <Badge color="yellow" variant="light">WIP</Badge>
              </Group>
            }
            overlayProps={{ backgroundOpacity: 0.2, blur: 2 }}
            size="md"
            zIndex={1000}
          >
            <Stack spacing="xl" mt="md">
              
              {/* Avviso In Lavorazione */}
              <Paper p="md" radius="md" style={{ backgroundColor: '#fff9db', borderLeft: '4px solid #fcc419' }}>
                <Group wrap="nowrap" align="flex-start">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#e67700" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                  <div>
                    <Text size="sm" fw={700} c="#d9480f">Modulo in Lavorazione</Text>
                    <Text size="xs" c="#e67700" mt={4} style={{ lineHeight: 1.4 }}>
                      L'integrazione delle API per i comandi start/stop del motore C++ è in fase di implementazione. L'interfaccia attualmente è puramente statica.
                    </Text>
                  </div>
                </Group>
              </Paper>

              {/* Bottoni Disabilitati */}
              <div>
                <Text size="sm" fw={600} c="#002147" mb="xs">Comandi Esecuzione Flotta</Text>
                <Group grow>
                  <Button 
                    color="red" 
                    variant="light" 
                    disabled 
                    leftSection={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                    }
                  >
                    Arresto d'Emergenza
                  </Button>
                  <Button 
                    disabled 
                    style={{ backgroundColor: '#f1f3f5', color: '#adb5bd' }}
                    leftSection={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    }
                  >
                    Avvia Sequenza
                  </Button>
                </Group>
              </div>

              {/*TODO: Environmental Parameters fake temporary */}
              <div>
                <Text size="sm" fw={600} c="#002147" mb="xs">Parametri Ambientali</Text>
                <Paper p="sm" withBorder radius="md" style={{ backgroundColor: '#f8f9fa' }}>
                   <Stack spacing="xs">
                      <Group justify="space-between">
                         <Text size="xs" c="dimmed">Frequenza di Trasmissione</Text>
                         <Badge color="gray" variant="outline">5000 ms</Badge>
                      </Group>
                      <Group justify="space-between">
                         <Text size="xs" c="dimmed">Moltiplicatore Temporale</Text>
                         <Badge color="gray" variant="outline">1.0 x</Badge>
                      </Group>
                      <Group justify="space-between">
                         <Text size="xs" c="dimmed">Algoritmo di Routing</Text>
                         <Badge color="gray" variant="outline">Deterministico</Badge>
                      </Group>
                   </Stack>
                </Paper>
              </div>

            </Stack>
          </Drawer>

          {splashVisibile && (
            <SplashScreen onFinished={() => setSplashVisibile(false)} />
          )}
        </MantineProvider>
      </BusProvider>
    </LinesProvider>
  );
}

export default App;