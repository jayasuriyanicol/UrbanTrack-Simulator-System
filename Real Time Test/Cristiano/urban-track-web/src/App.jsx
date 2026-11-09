import { useState, useEffect } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title, Drawer, Button, Group, Badge, MultiSelect, Select, Tooltip } from '@mantine/core';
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
  const [avvisoPianificazione, setAvvisoPianificazione] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [splashVisibile, setSplashVisibile] = useState(true);
  const [sezioneAttiva, setSezioneAttiva] = useState('simulatore');
  
  // ?STATUS: Indicates the control panel state
  const [pannelloOperativoAperto, setPannelloOperativoAperto] = useState(false);
  const [simulatoreRunning, setSimulatoreRunning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [erroreSimulatore, setErroreSimulatore] = useState('');

  // ?DATA: Options for buses and routes
  const [opzioniBus, setOpzioniBus] = useState([]);
  const [opzioniPercorso, setOpzioniPercorso] = useState([]);
  const [tuttiBusDB, setTuttiBusDB] = useState([]); 
  const [isLoadingDati, setIsLoadingDati] = useState(false);

  // ?SELECTIONS: Selected buses and selected route for the simulation.
  const [busSelezionati, setBusSelezionati] = useState([]);
  const [percorsoSelezionato, setPercorsoSelezionato] = useState(null);

  // ?STATES: Manage the start and end times of the service shift, as well as the date of the shift.
  const [orarioInizioTurno, setOrarioInizioTurno] = useState('');
  const [orarioFineTurno, setOrarioFineTurno] = useState('');
  const [turnoProgrammato, setTurnoProgrammato] = useState('');
  const [confermaAvvioSenzaTurno, setConfermaAvvioSenzaTurno] = useState(false);
  

  const formattaDataLocale = (data) => {
    const anno = data.getFullYear();
    const mese = String(data.getMonth() + 1).padStart(2, '0');
    const giorno = String(data.getDate()).padStart(2, '0');
    return `${anno}-${mese}-${giorno}`;
  };
  const oggiIso = formattaDataLocale(new Date());
  const domaniObj = new Date();
  domaniObj.setDate(domaniObj.getDate() + 1);
  const domaniIso = formattaDataLocale(domaniObj);
  const [dataTurno, setDataTurno] = useState(oggiIso);
  const lineaSelezionata = opzioniPercorso.find(percorso => percorso.value === percorsoSelezionato);
  const fingerprintTurno = JSON.stringify({
    bus: [...busSelezionati].sort(),
    idLinea: lineaSelezionata?.idLinea,
    data: dataTurno,
    inizio: orarioInizioTurno,
    fine: orarioFineTurno
  });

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

    //* SESSION: Check if we need to restore the fleet state after a reset
    if (sessionStorage.getItem('ripristino_flotta') === 'true') {
      setSplashVisibile(false); 
      setSezioneAttiva('mappa');
      setPannelloOperativoAperto(true);
      sessionStorage.removeItem('ripristino_flotta'); 
    }
  }, []);

 
  const fetchDatiDalDB = async () => {
    setIsLoadingDati(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // *Load the buses from the BE
      const resBus = await fetch('http://localhost:8080/api/bus', { headers }); 
      if (resBus.ok) {
        const busesDb = await resBus.json();
        setTuttiBusDB(busesDb); 

        if (busesDb.length > 0) {
          const opzioniB = busesDb.map(b => {
            const val = String(b.idBus != null ? b.idBus : (b.id != null ? b.id : Math.random()));
            const cap = b.capienzaMassima != null ? b.capienzaMassima : 'N/D';
            const stato = b.stato ? ` [${b.stato}]` : '';
            return {
              value: val, 
              label: `Bus ${val} (Cap: ${cap})${stato}` 
            };
          });
          setOpzioniBus(opzioniB);
          
         // *PRESERVE: If the previously selected buses are still available, keep them selected; otherwise, reset the selection.
          setBusSelezionati(prev => prev.length > 0 ? prev : []);
        }
      }

      // *Load the lines from the BE
      const resLinee = await fetch('http://localhost:8080/api/linee', { headers }); 
      if (resLinee.ok) {
        const lineeDb = await resLinee.json();
        if (lineeDb.length > 0) {
          const opzioniL = lineeDb.map(l => {
              const code = l.codiceLinea || 'N/D';
              const name = l.nomeLinea || 'Tratta Sconosciuta';
              const val = FILE_TRACCIATO_PER_LINEA[code] || 'data/percorsoRebibbiaPM.txt'; // Fallback per evitare crash
              return { value: val, label: `[${code}] ${name}`, idLinea: l.idLinea, codiceLinea: code };
            }).filter(Boolean);

          setOpzioniPercorso(opzioniL);
          setPercorsoSelezionato(prev => (prev && opzioniL.some(o => o.value === prev)) ? prev : (opzioniL[0]?.value || null));
        }
      }
    } catch (error) {
      console.error("ERRORE ! Connessione con il server per il caricamento dei dati:", error);
    } finally {
      setIsLoadingDati(false);
    }
  };

  useEffect(() => {
    if (pannelloOperativoAperto) {
      const tokenStatus = localStorage.getItem('jwt_token');
      fetch('http://localhost:8080/api/simulatore/status', {
        headers: { 'Authorization': `Bearer ${tokenStatus}` }
      })
        .then(res => res.json())
        .then(data => setSimulatoreRunning(data.isRunning))
        .catch(err => console.error("Errore controllo stato simulatore:", err));

      fetchDatiDalDB();
    }
  }, [pannelloOperativoAperto]);

  const validaPianificazioneTurno = () => {
    if (busSelezionati.length === 0 || !lineaSelezionata?.idLinea) {
      setAvvisoPianificazione({ title: 'Selezione incompleta', message: 'Seleziona almeno un autobus e un tracciato prima di programmare il turno.' });
      return false;
    }
    if (!dataTurno || !orarioInizioTurno || !orarioFineTurno) {
      setAvvisoPianificazione({ title: 'Orari incompleti', message: 'Inserisci la data, l’orario di inizio e l’orario di fine del turno.' });
      return false;
    }
    const inizioTurno = new Date(`${dataTurno}T${orarioInizioTurno}:00`);
    const fineTurno = new Date(`${dataTurno}T${orarioFineTurno}:00`);
    if (Number.isNaN(inizioTurno.getTime()) || Number.isNaN(fineTurno.getTime()) || fineTurno <= inizioTurno || dataTurno < oggiIso || dataTurno > domaniIso) {
      setAvvisoPianificazione({ title: 'Orari non validi', message: 'Seleziona oggi o domani e imposta un orario di fine successivo all’inizio.' });
      return false;
    }
    return true;
  };

  const programmaTurno = async () => {
    if (!validaPianificazioneTurno()) return;
    setIsProcessing(true);
    setErroreSimulatore('');
    try {
      const token = localStorage.getItem('jwt_token');
      for (const busId of busSelezionati) {
        const response = await fetch('http://localhost:8080/api/turni/salva', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({
            idBus: Number(busId),
            idLinea: lineaSelezionata.idLinea,
            dataTurno,
            oraInizio: `${dataTurno}T${orarioInizioTurno}:00`,
            oraFine: `${dataTurno}T${orarioFineTurno}:00`
          })
        });
        if (!response.ok) {
          const detail = await response.text();
          throw new Error(response.status === 409 ? 'È già programmato un turno per il bus selezionato negli orari scelti.' : (detail || 'Impossibile salvare il turno nel database.'));
        }
      }
      setTurnoProgrammato(fingerprintTurno);
      setAvvisoPianificazione({ title: 'Turno programmato', message: 'Il turno di servizio è stato salvato. Puoi avviare la corsa separatamente.' });
    } catch (error) {
      setAvvisoPianificazione({ title: 'Errore di pianificazione', message: error.message || 'Impossibile salvare il turno nel database.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const avviaCorsa = async () => {
    setIsProcessing(true);
    setErroreSimulatore('');
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch('http://localhost:8080/api/simulatore/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          busIds: busSelezionati.join(','),
          percorsoFile: percorsoSelezionato,
          idLinea: Number(lineaSelezionata.idLinea)
        })
      });
      const data = await response.json();
      setSimulatoreRunning(data.isRunning);
      if (!data.isRunning) setErroreSimulatore(data.message || 'Impossibile avviare il simulatore.');
    } catch (error) {
      console.error('Errore durante l’avvio della corsa:', error);
      setErroreSimulatore(error.message || 'Errore di comunicazione con il server.');
    } finally {
      setIsProcessing(false);
    }
  };

  const haTurnoProgrammazioneSalvato = async () => {
    if (turnoProgrammato === fingerprintTurno) return true;

    try {
      const token = localStorage.getItem('jwt_token');
      const dettagli = await Promise.all(busSelezionati.map(async busId => {
        const response = await fetch(`http://localhost:8080/api/bus/${busId}/dettagli`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error(`Non è stato possibile verificare la programmazione del bus ${busId}.`);
        }
        return response.json();
      }));
      const oraAttuale = Date.now();

      return dettagli.every(bus => {
        const turni = bus?.programmazioneProssimeOre || [];
        return turni.some(turno => {
          if (turno.codiceLinea !== lineaSelezionata?.codiceLinea) return false;
          const inizio = new Date(turno.oraInizio).getTime();
          const fine = new Date(turno.oraFine).getTime();
          if (!Number.isFinite(inizio) || !Number.isFinite(fine)) return false;

          if (orarioInizioTurno && orarioFineTurno) {
            return inizio === new Date(`${dataTurno}T${orarioInizioTurno}:00`).getTime()
              && fine === new Date(`${dataTurno}T${orarioFineTurno}:00`).getTime();
          }
          return inizio <= oraAttuale && oraAttuale <= fine;
        });
      });
    } catch (error) {
      throw new Error(error.message || 'Verifica della programmazione non riuscita.', { cause: error });
    }
  };

  const toggleSimulatore = async (action) => {
    if (action === 'start') {
      if (busSelezionati.length === 0 || !percorsoSelezionato || !lineaSelezionata?.idLinea) {
        setAvvisoPianificazione({ title: 'Selezione incompleta', message: 'Seleziona almeno un autobus e un tracciato prima di avviare la corsa.' });
        return;
      }
      let turnoSalvato;
      try {
        turnoSalvato = await haTurnoProgrammazioneSalvato();
      } catch (error) {
        setAvvisoPianificazione({
          title: 'Verifica non riuscita',
          message: error.message || 'Non è stato possibile verificare i turni salvati. Riprova prima di avviare.'
        });
        return;
      }
      if (!turnoSalvato) {
        setConfermaAvvioSenzaTurno(true);
        return;
      }
      await avviaCorsa();
      return;
    }
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch('http://localhost:8080/api/simulatore/stop', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setSimulatoreRunning(data.isRunning);
      if (!data.isRunning) setErroreSimulatore(data.message || 'Impossibile arrestare il simulatore.');
    } catch (error) {
      console.error('Errore durante l’arresto del simulatore:', error);
      setErroreSimulatore(error.message || 'Errore di comunicazione con il server.');
    } finally {
      setIsProcessing(false);
    }
  };
  // ?RESET: Function to reset the fleet state in the backend and refresh the page
  const azzeraStatoBus = async () => {
    setIsProcessing(true);
    console.log("[DEBUG REACT] Pulsante premuto: Avvio la richiesta di reset al backend...");
    try {
      const token = localStorage.getItem('jwt_token');
      
      const response = await fetch('http://localhost:8080/api/simulatore/reset-bus', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        }
      });
      
      const responseData = await response.json();
      console.log("[DEBUG REACT] Risposta ricevuta dal backend:", responseData);

     
      sessionStorage.setItem('ripristino_flotta', 'true');
      
      // *RELOAD: Refresh the page to reflect the reset state
      window.location.reload(); 
      
    } catch (error) {
      console.error("[ERRORE REACT] Impossibile chiamare l'API di reset:", error);
      setIsProcessing(false); 
    }
  }

  
  const selezionaBusDisponibili = () => {
    const disponibili = tuttiBusDB
      .filter(b => b.stato === 'FUORI_SERVIZIO' || b.stato === 'CAPOLINEA')
      .map(b => String(b.idBus || b.id));
    
    setBusSelezionati(disponibili.length > 0 ? disponibili : opzioniBus.map(o => o.value));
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
    <div style={{ position: 'relative', height: '100%' }}>
      <div style={{ display: sezioneAttiva === 'mappa' ? 'block' : 'none', height: '100%' }}>
        <MapView />
      </div>
      
      {/* CONTROL ROOM BUTTON */}
      {isAuthenticated && sezioneAttiva === 'mappa' && !pannelloOperativoAperto && (
        <Button
          onClick={() => setPannelloOperativoAperto(true)}
          style={{
            position: 'absolute', 
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 900, 
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            backgroundColor: '#002147',
            color: '#ffffff',
            height: '112px',
            width: '48px',
            padding: '0 10px',
            boxShadow: '-4px 0 15px rgba(0,0,0,0.3)'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: '10px', fontWeight: 800, letterSpacing: '0.25px', color: '#ffffff', whiteSpace: 'nowrap' }}>Control Room</span>
          </div>
        </Button>
      )}

      {sezioneAttiva === 'flotta' && <FleetGallery />}
      {sezioneAttiva === 'simulatore' && (
        <HomeSimulatore 
          onVaiAllaMappa={() => setSezioneAttiva('mappa')} 
          isLoggedIn={isAuthenticated}
          userName={userName}
          onApriPannello={handleApriPannello}
        />
      )}
    </div>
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
            opened={Boolean(avvisoPianificazione)}
            onClose={() => setAvvisoPianificazione(null)}
            centered
            withCloseButton={false}
            zIndex={100000}
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff', opacity: 1, backdropFilter: 'none' },
              body: { backgroundColor: '#ffffff', opacity: 1 }
            }}
          >
            <Paper p="xl" radius="md" style={{ backgroundColor: '#ffffff', textAlign: 'center' }}>
              <Stack align="center" spacing="md" py="md">
                <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} />
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#e8eef5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002147', fontSize: '22px', fontWeight: 'bold' }}>!</div>
                <Title order={4} c="#002147" fw={600}>{avvisoPianificazione?.title}</Title>
                <Text size="xs" c="dimmed" ta="center" maw={300} style={{ lineHeight: '1.4' }}>
                  {avvisoPianificazione?.message}
                </Text>
                <Button fullWidth size="xs" radius="sm" style={{ backgroundColor: '#002147', marginTop: '8px' }} onClick={() => setAvvisoPianificazione(null)}>
                  Ho capito
                </Button>
              </Stack>
            </Paper>
          </Modal>

          <Modal
            opened={confermaAvvioSenzaTurno}
            onClose={() => setConfermaAvvioSenzaTurno(false)}
            centered
            withCloseButton={false}
            zIndex={100000}
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff', opacity: 1, backdropFilter: 'none' },
              body: { backgroundColor: '#ffffff', opacity: 1 }
            }}
          >
            <Paper p="xl" radius="md" style={{ backgroundColor: '#ffffff', textAlign: 'center' }}>
              <Stack align="center" spacing="md" py="md">
                <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain', display: 'block' }} />
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#e8eef5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002147', fontSize: '22px', fontWeight: 'bold' }}>?</div>
                <Title order={4} c="#002147" fw={600}>Turno non programmato</Title>
                <Text size="xs" c="dimmed" ta="center" maw={300} style={{ lineHeight: '1.4' }}>
                  Non risulta salvato un turno per i parametri selezionati. Vuoi avviare comunque la corsa?
                </Text>
                <Group grow w="100%" mt="xs">
                  <Button size="xs" radius="sm" variant="default" onClick={() => setConfermaAvvioSenzaTurno(false)}>
                    No, continua la pianificazione
                  </Button>
                  <Button
                    size="xs"
                    radius="sm"
                    style={{ backgroundColor: '#002147' }}
                    onClick={() => {
                      setConfermaAvvioSenzaTurno(false);
                      avviaCorsa();
                    }}
                  >
                    Sì, avvia la corsa
                  </Button>
                </Group>
              </Stack>
            </Paper>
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

          {/* CONTROL ROOM DRAWER */}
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

              {/*SELECTION PANEL*/}
              <Paper p="md" withBorder radius="md">
                <Stack spacing="md">
                  <Group justify="space-between" mb={-8}>
                    <Text size="sm" fw={600} c="#002147">Parametri di Configurazione</Text>
                    <Button variant="transparent" size="xs" color="blue" onClick={selezionaBusDisponibili} p={0} disabled={simulatoreRunning || isProcessing}>
                      Seleziona Bus disponibili
                    </Button>
                  </Group>
                  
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

                  {/*MANAGE SERVICE SHIFT TIMES AND DATE*/}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                    <Text size="xs" fw={600} c="#002147">Pianificazione Turno di Servizio</Text>
                    <input 
                      type="date" 
                      min={oggiIso} 
                      max={domaniIso}
                      value={dataTurno} 
                      onChange={(e) => setDataTurno(e.target.value)}
                      style={{ padding: '6px 8px', borderRadius: '4px', border: '1px solid #ced4da', fontSize: '0.85rem' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <Text size="10px" c="dimmed">Inizio</Text>
                        <input 
                          type="time" 
                          value={orarioInizioTurno} 
                          onChange={(e) => setOrarioInizioTurno(e.target.value)}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #ced4da', fontSize: '0.85rem' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <Text size="10px" c="dimmed">Fine</Text>
                        <input 
                          type="time" 
                          value={orarioFineTurno} 
                          onChange={(e) => setOrarioFineTurno(e.target.value)}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #ced4da', fontSize: '0.85rem' }}
                        />
                      </div>
                    </div>
                    <Button
                      fullWidth
                      variant={turnoProgrammato === fingerprintTurno ? 'light' : 'filled'}
                      color="#002147"
                      onClick={programmaTurno}
                      disabled={simulatoreRunning || isProcessing || isLoadingDati}
                      loading={isProcessing}
                    >
                      {turnoProgrammato === fingerprintTurno ? 'Turno programmato' : 'Programma turno'}
                    </Button>
                  </div>
                </Stack>
              </Paper>

              <div>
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
                    Avvia corsa
                  </Button>
                </Group>
              
                {!simulatoreRunning && (
                  <div style={{ marginTop: '15px' }}>
                    <Tooltip 
                      label="Forza tutti i veicoli in 'Fuori Servizio' per sbloccare eventuali anomalie di fine corsa" 
                      position="top" 
                      withArrow 
                      multiline 
                      w={220}
                    >
                      <Button 
                        variant="default" 
                        size="sm" 
                        fullWidth
                        onClick={azzeraStatoBus}
                        loading={isProcessing}
                        disabled={isProcessing}
                        leftSection={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#868e96" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg>}
                        style={{
                          border: '1px dashed #ced4da',
                          backgroundColor: 'transparent',
                          color: '#495057',
                          fontWeight: 500,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        Ripristina stato flotta
                      </Button>
                    </Tooltip>
                  </div>
                )}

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