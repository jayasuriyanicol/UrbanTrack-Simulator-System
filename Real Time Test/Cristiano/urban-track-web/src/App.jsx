import { useState, useEffect } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title } from '@mantine/core';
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
                  👋
                </div>

                <Stack align="center" spacing={4} mt="sm">
                  <Title order={4} c="#002147" fw={600}>
                    Arrivederci{userName ? `, ${userName}` : ''}!
                  </Title>
                  <Text size="xs" c="dimmed" ta="center">
                    Disconnessione dal pannello operativo avvenuta con SUCCESSO !
                  </Text>
                </Stack>
                
                <Loader color="#002147" size="sm" type="dots" mt="xs" />
              </Stack>
            </Paper>
          </Modal>

          {splashVisibile && (
            <SplashScreen onFinished={() => setSplashVisibile(false)} />
          )}
        </MantineProvider>
      </BusProvider>
    </LinesProvider>
  );
}

export default App;