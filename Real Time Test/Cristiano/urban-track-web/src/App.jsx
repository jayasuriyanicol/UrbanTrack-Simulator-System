import { useState, useEffect } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title, Drawer, Button, Group, Badge, MultiSelect, Select } from '@mantine/core';
import { BusProvider } from './context/BusContext';
import { LinesProvider } from './context/LinesContext';
import logoNavy from './assets/logo-bus/urbantrack-logo-navy.png';
import '@mantine/core/styles.css';

// *Coordinate of lines, used to map the line code to a specific GPS track file. 
const FILE_TRACCIATO_PER_LINEA = {
  'RM01': 'data/percorsoPMaRebibbia.txt',          
  'RM02': 'data/percorsoPMaMarcoSimone.txt',       
  'RM03': 'data/percorsoLidoCentroFiumicino.txt',  
  'RM04': 'data/percorsoRebibbiaPM.txt',           
  'GD01': 'data/percorsoMarcoSimonePM.txt',       
  'FM01': 'data/percorsoFiumicinoLidoCentro.txt'   
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState(''); 
  const [loginModalOpened, setLoginModalOpened] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [splashVisibile, setSplashVisibile] = useState(true);
  const [sezioneAttiva, setSezioneAttiva] = useState('simulatore');
  

  // ?STATUS: Indicates the control panel state (open/closed), simulator running state, processing state, and any error messages from the simulator.
  const [pannelloOperativoAperto, setPannelloOperativoAperto] = useState(false);
  const [simulatoreRunning, setSimulatoreRunning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [erroreSimulatore, setErroreSimulatore] = useState('');

  // ?DATA: Options for buses and routes, loading state, and user selections for buses and routes.
  const [opzioniBus, setOpzioniBus] = useState([]);
  const [opzioniPercorso, setOpzioniPercorso] = useState([]);
  const [isLoadingDati, setIsLoadingDati] = useState(false);

  // ?SELECTIONS: Selected buses and selected route for the simulation.
  const [busSelezionati, setBusSelezionati] = useState([]);
  const [percorsoSelezionato, setPercorsoSelezionato] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const email = localStorage.getItem('user_email');
    const name = localStorage.getItem('user_name'); 
    
    if (token) {
      setIsAuthenticated(true);
      setUserEmail(email || '');
      setUserName(name || ''); 
    }

    if (window.location.pathname.includes('/reset-password')) {
      setLoginModalOpened(true);
    }
  }, []);


  useEffect(() => {
    if (pannelloOperativoAperto) {
      
      // *AUTH: Check the simulator status from the backend using the JWT token for authorization.
      const tokenStatus = localStorage.getItem('jwt_token');
      fetch('http://localhost:8080/api/simulatore/status', {
        headers: { 'Authorization': `Bearer ${tokenStatus}` }
      })
        .then(res => res.json())
        .then(data => setSimulatoreRunning(data.isRunning))
        .catch(err => console.error("Errore controllo stato simulatore:", err));

      const fetchDatiDalDB = async () => {
        setIsLoadingDati(true);
        
        try {
          const token = localStorage.getItem('jwt_token');
          const headers = { 'Authorization': `Bearer ${token}` };

          // *Load the buses from the BE
          const resBus = await fetch('http://localhost:8080/api/bus', { headers }); 
          if (resBus.ok) {
            const busesDb = await resBus.json();
            if (busesDb.length > 0) {
              const opzioniB = busesDb.map(b => {
                const val = String(b.idBus != null ? b.idBus : (b.id != null ? b.id : Math.random()));
                const cap = b.capienzaMassima != null ? b.capienzaMassima : 'N/D';
                return {
                  value: val, 
                  label: `Bus ${val} (Capienza: ${cap})`
                };
              });
              setOpzioniBus(opzioniB);
              setBusSelezionati(prev => prev.length === 0 ? [opzioniB[0].value] : prev);
            }
          }

          // *Load the lines from the BE, with a realtive advoidance of lines that do not have a mapped GPS track file.
          const resLinee = await fetch('http://localhost:8080/api/linee', { headers }); 
          if (resLinee.ok) {
            const lineeDb = await resLinee.json();
            if (lineeDb.length > 0) {
              const opzioniL = lineeDb
                .map(l => {
                  const code = l.codiceLinea || 'N/D';
                  const name = l.nomeLinea || 'Tratta Sconosciuta';
                  const val = FILE_TRACCIATO_PER_LINEA[code];

                 
                  if (!val) {
                    console.warn(`[ERROR LOAD] ATTENZIONE ! Non risulta nessun file di tracciato mappato per la linea ${code} (${name}).`);
                    return null;
                  }

                  return { value: val, label: `[${code}] ${name}` };
                })
                .filter(Boolean);

              setOpzioniPercorso(opzioniL);
              setPercorsoSelezionato(prev =>
                (prev && opzioniL.some(o => o.value === prev)) ? prev : (opzioniL[0]?.value || null)
              );
            }
          }

        } catch (error) {
          console.error("ERRORE ! Connessione con il server per il caricamento dei dati:", error);
        } finally {
          setIsLoadingDati(false);
        }
      };

      fetchDatiDalDB();
    }
  }, [pannelloOperativoAperto]);

  const toggleSimulatore = async (action) => {
    setIsProcessing(true);
    setErroreSimulatore('');
    try {
      const token = localStorage.getItem('jwt_token');
      
      const payload = action === 'start' ? {
        busIds: busSelezionati.join(','),
        percorsoFile: percorsoSelezionato
      } : null;

      const response = await fetch(`http://localhost:8080/api/simulatore/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: payload ? JSON.stringify(payload) : null 
      });
      
      const data = await response.json();
      setSimulatoreRunning(data.isRunning);

      // *HANDLE: Manage error messages from the BE 
      if (!data.isRunning && action === 'start') {
        setErroreSimulatore(data.message || 'ATTENZIONE ! Impossibile avviare il simulatore.');
      }
    } catch (error) {
      console.error(`ERRORE ! Comando ${action} FALLITO:`, error);
      setErroreSimulatore('ATTENZIONE ! Errore di comunicazione con il server.');
    } finally {
      setIsProcessing(false);
    }
  };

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
      setSezioneAttiva('simulatore'); 
    }, 1800);
  };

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
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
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
                <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} />
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#f1f3f5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002147', fontSize: '20px', fontWeight: 'bold' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </div>
                <Stack align="center" spacing={4} mt="sm">
                  <Title order={4} c="#002147" fw={600}>Arrivederci{userName ? `, ${userName}` : ''}!</Title>
                  <Text size="xs" c="dimmed" ta="center">Disconnessione dal pannello operativo avvenuta con SUCCESSO.</Text>
                </Stack>
                <Loader color="#002147" size="sm" type="dots" mt="xs" />
              </Stack>
            </Paper>
          </Modal>

          {/*STATUS CONTROL*/}
          <Drawer
            opened={pannelloOperativoAperto}
            onClose={() => setPannelloOperativoAperto(false)}
            position="right"
            title={
              <Group spacing="xs">
                <Title order={4} c="#002147">Control Room</Title>
                {simulatoreRunning ? (
                  <Badge color="green" variant="light">In Esecuzione</Badge>
                ) : (
                  <Badge color="gray" variant="light">Standby</Badge>
                )}
              </Group>
            }
            overlayProps={{ backgroundOpacity: 0.2, blur: 2 }}
            size="md"
            zIndex={1000}
          >
            <Stack spacing="xl" mt="md">
              
              {simulatoreRunning ? (
                <Paper p="md" radius="md" style={{ backgroundColor: '#eefcf5', borderLeft: '4px solid #2b8a3e' }}>
                  <Group wrap="nowrap" align="flex-start">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2b8a3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <div>
                      <Text size="sm" fw={700} c="#2b8a3e">Trasmissione Attiva</Text>
                      <Text size="xs" c="#2b8a3e" mt={4} style={{ lineHeight: 1.4 }}>
                        Il motore C++ sta elaborando i tracciati GPS e iniettando le posizioni vettoriali in tempo reale nel database.
                      </Text>
                    </div>
                  </Group>
                </Paper>
              ) : (
                <Paper p="md" radius="md" style={{ backgroundColor: '#f8f9fa', borderLeft: '4px solid #ced4da' }}>
                  <Group wrap="nowrap" align="flex-start">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#868e96" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    <div>
                      <Text size="sm" fw={700} c="#495057">Sistema in Standby</Text>
                      <Text size="xs" c="#868e96" mt={4} style={{ lineHeight: 1.4 }}>
                        Benvenuto nel pannello operativo. Seleziona i bus e il tracciato per avviare la simulazione in tempo reale.
                      </Text>
                    </div>
                  </Group>
                </Paper>
              )}

              {/*DINAMIC SECTION*/}
              <Paper p="md" withBorder radius="md">
                <Stack spacing="md">
                  <Text size="sm" fw={600} c="#002147">Parametri di Configurazione</Text>
                  
                  <MultiSelect
                    label="Autobus da monitorare"
                    placeholder={isLoadingDati ? "Caricamento in corso ..." : "Seleziona uno o piu' mezzi"}
                    data={opzioniBus}
                    value={busSelezionati}
                    onChange={setBusSelezionati}
                    disabled={simulatoreRunning || isProcessing || isLoadingDati}
                    clearable
                    searchable
                    comboboxProps={{ zIndex: 2000, withinPortal: true }}
                  />

                  <Select
                    label="Tracciato Operativo"
                    placeholder={isLoadingDati ? "Caricamento in corso ..." : "Seleziona il percorso sorgente"}
                    data={opzioniPercorso}
                    value={percorsoSelezionato}
                    onChange={setPercorsoSelezionato}
                    disabled={simulatoreRunning || isProcessing || isLoadingDati}
                    searchable
                    comboboxProps={{ zIndex: 2000, withinPortal: true }}
                  />
                </Stack>
              </Paper>

              <div>
                {/*PRINT STATUS ERROR BE*/}
                {erroreSimulatore && (
                  <Text size="xs" c="red" mb="sm" ta="center" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>
                    {erroreSimulatore}
                  </Text>
                )}

                <Group grow>
                  <Button 
                    color="red" 
                    variant="light" 
                    disabled={!simulatoreRunning || isProcessing}
                    loading={isProcessing && simulatoreRunning}
                    onClick={() => toggleSimulatore('stop')}
                    leftSection={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>}
                  >
                    Arresto
                  </Button>
                  <Button 
                    disabled={simulatoreRunning || isProcessing || busSelezionati.length === 0 || !percorsoSelezionato}
                    loading={isProcessing && !simulatoreRunning}
                    onClick={() => toggleSimulatore('start')}
                    style={{ backgroundColor: (simulatoreRunning || busSelezionati.length === 0 || !percorsoSelezionato) ? '#f1f3f5' : '#002147', color: (simulatoreRunning || busSelezionati.length === 0 || !percorsoSelezionato) ? '#adb5bd' : '#fff' }}
                    leftSection={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>}
                  >
                    Avvia Sequenza
                  </Button>
                </Group>
                {(busSelezionati.length === 0 || !percorsoSelezionato) && !simulatoreRunning && !isLoadingDati && (
                   <Text size="xs" c="red" mt="xs" ta="center">Seleziona almeno un bus e un tracciato per avviare</Text>
                )}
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