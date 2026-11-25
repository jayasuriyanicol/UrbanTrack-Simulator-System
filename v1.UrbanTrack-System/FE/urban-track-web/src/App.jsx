import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
import FleetGallery from './components/FleetGallery';
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title, Drawer, Button, Group, Badge, MultiSelect, Select, Tooltip, TextInput, PasswordInput } from '@mantine/core';
import { BusProvider } from './context/BusContext';
import { useBus } from './context/BusContext';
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

const MinimalIcon = ({ type, size = 16 }) => {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: '#002147', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (type === 'identity') return <svg {...common}><circle cx="12" cy="8" r="3.25" /><path d="M5.5 20c.8-4.1 3-6.1 6.5-6.1s5.7 2 6.5 6.1" /></svg>;
  if (type === 'password') return <svg {...common}><rect x="4.5" y="10" width="15" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
  return <svg {...common}><path d="M5 3.5h12l2 2V20H5z" /><path d="M8 3.5v5h8v-5M8.5 20v-6h7v6" /></svg>;
};

const ProfileMinimalItem = ({ type, label }) => (
  <Group gap="xs" wrap="nowrap" style={{ color: '#002147' }}>
    <MinimalIcon type={type} />
    <Text size="xs" fw={600}>{label}</Text>
  </Group>
);

function AppContent() {
  const { setCrowdLevel } = useBus();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [loginModalOpened, setLoginModalOpened] = useState(false);
  const [avvisoPianificazione, setAvvisoPianificazione] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [splashVisibile, setSplashVisibile] = useState(true);
  const [sezioneAttiva, setSezioneAttiva] = useState('simulatore');
  const [userSurname, setUserSurname] = useState('');
  const [profileModalOpened, setProfileModalOpened] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileSurname, setProfileSurname] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [originalProfileName, setOriginalProfileName] = useState('');
  const [originalProfileSurname, setOriginalProfileSurname] = useState('');
  const [profileConfirmOpened, setProfileConfirmOpened] = useState(false);
  const [profileSuccessOpened, setProfileSuccessOpened] = useState(false);

  // ?STATUS: Indicates the control panel state
  const [pannelloOperativoAperto, setPannelloOperativoAperto] = useState(false);
  const [simulatoreRunning, setSimulatoreRunning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [erroreSimulatore, setErroreSimulatore] = useState('');
  const [livelloAffollamento, setLivelloAffollamento] = useState(null);
  const [turniSalvati, setTurniSalvati] = useState([]);
  const [oraAttualeMs, setOraAttualeMs] = useState(0);

  const handleSplashFinished = useCallback(() => {
    setSplashVisibile(false);
  }, []);

  const aggiornaAffollamento = (livello) => {
    setLivelloAffollamento(livello);
    setCrowdLevel(busSelezionati, livello);
  };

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
  const chiaveBusSelezionati = [...busSelezionati].sort().join(',');
  const inizioTurnoSelezionato = orarioInizioTurno
      ? new Date(`${dataTurno}T${orarioInizioTurno}:00`).getTime()
      : null;
  const fineTurnoSelezionato = orarioFineTurno
      ? new Date(`${dataTurno}T${orarioFineTurno}:00`).getTime()
      : null;
  const turnoEsattoSalvato = busSelezionati.length > 0 && busSelezionati.every(idBus =>
      turniSalvati.some(turno => Number(turno.idBus) === Number(idBus)
          && String(turno.idLinea) === String(lineaSelezionata?.idLinea)
          && new Date(turno.oraInizio).getTime() === inizioTurnoSelezionato
          && new Date(turno.oraFine).getTime() === fineTurnoSelezionato)
  );

  useEffect(() => {
    const isFleetReset = sessionStorage.getItem('ripristino_flotta') === 'true';

    if (import.meta.env.VITE_FORCE_LOGOUT_ON_START === 'true' && !isFleetReset) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_surname');
      setUserSurname('');
    }

    const token = localStorage.getItem('jwt_token');
    const email = localStorage.getItem('user_email');
    const name = localStorage.getItem('user_name');
    const surname = localStorage.getItem('user_surname');

    if (token) {
      setIsAuthenticated(true);
      setUserEmail(email || '');
      setUserName(name || '');
      setUserSurname(surname || '');
    } else {
      setIsAuthenticated(false);
      setUserEmail('');
      setUserName('');
      setUserSurname('');
    }

    if (window.location.pathname.includes('/reset-password')) {
      setLoginModalOpened(true);
    }

    //* SESSION: Check if we need to restore the fleet state after a reset
    if (isFleetReset) {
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
            const val = FILE_TRACCIATO_PER_LINEA[code] || 'data/percorsoRebibbiaPM.txt'; // Safe fallback route.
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

  const caricaTurniSalvati = useCallback(async (idsBus = busSelezionati) => {
    if (idsBus.length === 0) {
      setTurniSalvati([]);
      return [];
    }

    const token = localStorage.getItem('jwt_token');
    const risultati = await Promise.all(idsBus.map(async idBus => {
      const response = await fetch(`http://localhost:8080/api/bus/${idBus}/dettagli`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(`Non Ã¨ stato possibile recuperare i turni del bus ${idBus}.`);
      const dettagli = await response.json();
      return (dettagli?.programmazioneProssimeOre || []).map(turno => ({
        ...turno,
        idBus: Number(idBus)
      }));
    }));
    const turni = risultati.flat();
    setTurniSalvati(turni);
    return turni;
  }, [busSelezionati]);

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

  useEffect(() => {
    if (!pannelloOperativoAperto) return undefined;
    let attivo = true;
    const aggiornaStato = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        const response = await fetch('http://localhost:8080/api/simulatore/status', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error(`Stato simulatore: ${response.status}`);
        const data = await response.json();
        if (attivo) setSimulatoreRunning(data.isRunning);
      } catch (error) {
        console.error('Errore controllo stato simulatore:', error);
      }
    };

    aggiornaStato();
    const timerStato = setInterval(aggiornaStato, 3000);
    const timerOrario = setInterval(() => setOraAttualeMs(Date.now()), 1000);
    return () => {
      attivo = false;
      clearInterval(timerStato);
      clearInterval(timerOrario);
    };
  }, [pannelloOperativoAperto]);

  useEffect(() => {
    if (!pannelloOperativoAperto || !chiaveBusSelezionati) return undefined;
    caricaTurniSalvati().catch(error => {
      console.error('Errore nel recupero dei turni salvati:', error);
    });
    return undefined;
  }, [pannelloOperativoAperto, chiaveBusSelezionati, caricaTurniSalvati]);

  useEffect(() => {
    if (!pannelloOperativoAperto || !chiaveBusSelezionati) return undefined;
    const timer = setInterval(() => {
      caricaTurniSalvati().catch(error => {
        console.error('Aggiornamento dei turni salvati non riuscito:', error);
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [pannelloOperativoAperto, chiaveBusSelezionati, caricaTurniSalvati]);

  const validaPianificazioneTurno = () => {
    if (busSelezionati.length === 0 || !lineaSelezionata?.idLinea) {
      setAvvisoPianificazione({ title: 'Selezione incompleta', message: 'Seleziona almeno un autobus e un tracciato prima di programmare il turno.' });
      return false;
    }
    if (!dataTurno || !orarioInizioTurno || !orarioFineTurno) {
      setAvvisoPianificazione({ title: 'Orari incompleti', message: 'Inserisci la data, lâ€™orario di inizio e lâ€™orario di fine del turno.' });
      return false;
    }
    const inizioTurno = new Date(`${dataTurno}T${orarioInizioTurno}:00`);
    const fineTurno = new Date(`${dataTurno}T${orarioFineTurno}:00`);
    if (Number.isNaN(inizioTurno.getTime()) || Number.isNaN(fineTurno.getTime()) || inizioTurno.getTime() <= Date.now() || fineTurno <= inizioTurno || dataTurno < oggiIso || dataTurno > domaniIso) {
      setAvvisoPianificazione({ title: 'Orari non validi', message: 'Seleziona oggi o domani e imposta un inizio futuro e una fine successiva.' });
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
          throw new Error(response.status === 409 ? 'Ãˆ giÃ  programmato un turno per il bus selezionato negli orari scelti.' : (detail || 'Impossibile salvare il turno nel database.'));
        }
      }
      try {
        await caricaTurniSalvati(busSelezionati);
      } catch (error) {
        console.error('Turno salvato ma aggiornamento elenco non riuscito:', error);
      }
      setTurnoProgrammato(fingerprintTurno);
      setAvvisoPianificazione({ title: 'Turno programmato', message: 'Il turno Ã¨ visibile alle fermate e il bus partirÃ  automaticamente allâ€™orario impostato.' });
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

      const body = await response.text();
      let data = {};
      if (body.trim()) {
        try {
          data = JSON.parse(body);
        } catch {
          throw new Error(`ATTENZIONE ! Risposta non valida dal backend (${response.status}): ${body.slice(0, 300)}`);
        }
      }
      if (!response.ok) {
        throw new Error(data.message || `ERRORE ! Avvio simulatore fallito (HTTP ${response.status}).`);
      }
      setSimulatoreRunning(Boolean(data.isRunning));
      if (!data.isRunning) setErroreSimulatore(data.message || 'Impossibile avviare il simulatore.');
    } catch (error) {
      console.error('Errore durante lâ€™avvio della corsa:', error);
      setErroreSimulatore(error.message || 'Errore di comunicazione con il server.');
    } finally {
      setIsProcessing(false);
    }
  };

  const verificaTurniSelezionati = async () => {
    try {
      const token = localStorage.getItem('jwt_token');
      const dettagli = await Promise.all(busSelezionati.map(async busId => {
        const response = await fetch(`http://localhost:8080/api/bus/${busId}/dettagli`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error(`Non Ã¨ stato possibile verificare la programmazione del bus ${busId}.`);
        }
        return response.json();
      }));
      const inizioRichiesto = new Date(`${dataTurno}T${orarioInizioTurno}:00`).getTime();
      const fineRichiesta = new Date(`${dataTurno}T${orarioFineTurno}:00`).getTime();
      const turni = dettagli.flatMap((bus, index) => (bus?.programmazioneProssimeOre || [])
          .map(turno => ({ ...turno, idBus: Number(busSelezionati[index]) })));
      const corrispondenze = dettagli.map((bus, index) =>
          (bus?.programmazioneProssimeOre || []).some(turno =>
              String(turno.idLinea) === String(lineaSelezionata?.idLinea)
              && new Date(turno.oraInizio).getTime() === inizioRichiesto
              && new Date(turno.oraFine).getTime() === fineRichiesta
          ) ? Number(busSelezionati[index]) : null
      ).filter(idBus => idBus !== null);
      const riservazione = turni
          .filter(turno => new Date(turno.oraFine).getTime() > Date.now())
          .sort((a, b) => new Date(a.oraInizio) - new Date(b.oraInizio))[0] || null;
      return {
        corrisponde: corrispondenze.length === busSelezionati.length,
        inizio: corrispondenze.length === busSelezionati.length ? inizioRichiesto : null,
        riservazione
      };
    } catch (error) {
      throw new Error(error.message || 'Verifica della programmazione non riuscita.', { cause: error });
    }
  };

  const cancellaTurno = async (idTurno) => {
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch('http://localhost:8080/api/turni/cancella', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify([idTurno])
      });
      if (!response.ok) {
        const dettaglio = await response.text();
        throw new Error(dettaglio || 'Impossibile cancellare il turno programmato.');
      }
      await caricaTurniSalvati();
      setTurnoProgrammato('');
      setAvvisoPianificazione({ title: 'Turno cancellato', message: 'La corsa programmata Ã¨ stata annullata.' });
    } catch (error) {
      setAvvisoPianificazione({ title: 'Cancellazione non riuscita', message: error.message || 'Impossibile cancellare il turno.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleSimulatore = async (action) => {
    if (action === 'start') {
      if (busSelezionati.length === 0 || !percorsoSelezionato || !lineaSelezionata?.idLinea) {
        setAvvisoPianificazione({ title: 'Selezione incompleta', message: 'Seleziona almeno un autobus e un tracciato prima di avviare la corsa.' });
        return;
      }
      let verifica;
      try {
        verifica = await verificaTurniSelezionati();
      } catch (error) {
        setAvvisoPianificazione({
          title: 'Verifica non riuscita',
          message: error.message || 'Non Ã¨ stato possibile verificare i turni salvati. Riprova prima di avviare.'
        });
        return;
      }
      if (verifica.corrisponde && verifica.inizio > Date.now()) {
        setAvvisoPianificazione({
          title: 'Turno non ancora iniziato',
          message: `Il bus partirÃ  automaticamente alle ${new Date(verifica.inizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Puoi avviarlo manualmente da quellâ€™orario.`
        });
        return;
      }
      if (!verifica.corrisponde && verifica.riservazione) {
        setAvvisoPianificazione({
          title: 'Bus giÃ  programmato',
          message: `Il bus ${verifica.riservazione.idBus} Ã¨ riservato alla linea ${verifica.riservazione.codiceLinea} dalle ${new Date(verifica.riservazione.oraInizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Seleziona i dati del turno salvato.`
        });
        return;
      }
      if (!verifica.corrisponde) {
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
      if (data.isRunning) {
        setErroreSimulatore(data.message || 'Impossibile arrestare il simulatore.');
      } else {
        setAvvisoPianificazione({
          title: 'Simulatore arrestato',
          message: 'Il simulatore Ã¨ stato arrestato correttamente.'
        });
      }
    } catch (error) {
      console.error('Errore durante lâ€™arresto del simulatore:', error);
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
      setAvvisoPianificazione({
        title: 'Stato flotta ripristinato',
        message: 'La flotta Ã¨ stata riportata allo stato iniziale. La pagina verrÃ  aggiornata.'
      });
      window.setTimeout(() => window.location.reload(), 1200);

    } catch (error) {
      console.error("[ERRORE REACT] Impossibile chiamare l'API di reset:", error);
      setIsProcessing(false);
      setErroreSimulatore(error.message || 'Impossibile ripristinare lo stato della flotta.');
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
      localStorage.removeItem('user_surname');
      setIsAuthenticated(false);
      setUserEmail('');
      setUserName('');
      setUserSurname('');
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

  // *Profile info modal
  const handleApriProfilo = async () => {
    setProfileName(userName || '');
    setProfilePassword('');
    const token = localStorage.getItem('jwt_token');
    try {
      const response = await fetch('http://localhost:8080/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const profile = await response.json();
        setProfileName(profile.nome || '');
        setProfileSurname(profile.cognome || '');
        setUserName(profile.nome || '');
        setUserSurname(profile.cognome || '');
        setOriginalProfileName(profile.nome || '');
        setOriginalProfileSurname(profile.cognome || '');
      }
    } catch (error) {
      console.error('ATTENZIONE ! Impossibile caricare il profilo:', error);
    }
    setProfileModalOpened(true);
  };

  const handleSalvaProfilo = () => {
    const nome = profileName.trim();
    const cognome = profileSurname.trim();

    if (!nome && !cognome) {
      setAvvisoPianificazione({
        title: 'Modifica non consentita',
        messageBold: 'Nome e cognome sono obbligatori.',
        message: 'Inserisci almeno un carattere valido in entrambi i campi.'
      });
      return;
    }
    if (!nome) {
      setAvvisoPianificazione({
        title: 'Modifica non consentita',
        messageBold: 'Il nome Ã¨ obbligatorio.',
        message: 'Lo spazio vuoto o una stringa composta solo da spazi non Ã¨ valida.'
      });
      return;
    }
    if (!cognome) {
      setAvvisoPianificazione({
        title: 'Modifica non consentita',
        messageBold: 'Il cognome Ã¨ obbligatorio.',
        message: 'Lo spazio vuoto o una stringa composta solo da spazi non Ã¨ valida.'
      });
      return;
    }
    if (profilePassword && profilePassword.length < 8) {
      setAvvisoPianificazione({ title: 'Password non valida', messageBold: 'La password deve contenere almeno 8 caratteri.', message: '' });
      return;
    }
    if (profilePassword && profilePassword.length > 30) {
      setAvvisoPianificazione({ title: 'Password troppo lunga', messageBold: 'La password può contenere al massimo 30 caratteri.', message: '' });
      return;
    }
    if (nome.length > 50) {
      setAvvisoPianificazione({ title: 'Nome troppo lungo', messageBold: 'Il nome puÃ² contenere al massimo 50 caratteri.', message: '' });
      return;
    }
    if (cognome.length > 60) {
      setAvvisoPianificazione({ title: 'Cognome troppo lungo', messageBold: 'Il cognome puÃ² contenere al massimo 60 caratteri.', message: '' });
      return;
    }

    const nessunaModifica = nome === originalProfileName.trim()
      && cognome === originalProfileSurname.trim()
      && !profilePassword;

    if (nessunaModifica) {
      setAvvisoPianificazione({
        title: 'Nessuna modifica rilevata',
        messageBold: 'Non è stata effettuata alcuna modifica.',
        message: 'Modifica nome, cognome o password prima di procedere.'
      });
      return;
    }

    setProfileConfirmOpened(true);
  };

  const confermaSalvaProfilo = async () => {
    setProfileSaving(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch('http://localhost:8080/api/auth/profile', {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: profileName.trim(), cognome: profileSurname.trim(), password: profilePassword || null })
      });
      if (!response.ok) throw new Error(await response.text());

      localStorage.setItem('user_name', profileName.trim());
      localStorage.setItem('user_surname', profileSurname.trim());
      setProfileConfirmOpened(false);
      setProfileModalOpened(false);
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_role');
      setIsAuthenticated(false);
      setProfileSuccessOpened(true);
    } catch (error) {
      setProfileConfirmOpened(false);
      setAvvisoPianificazione({ title: 'Aggiornamento non riuscito', message: error.message || 'Impossibile aggiornare il profilo.' });
    } finally {
      setProfileSaving(false);
    }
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
              userSurname,
              onOpenLogin: () => setLoginModalOpened(true),
              onOpenProfile: handleApriProfilo,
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
          <Login onLoginSuccess={(token, email, name, surname) => {
            setIsAuthenticated(true);
            setUserEmail(email);
            setUserName(name || '');
            setUserSurname(surname || '');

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
                {avvisoPianificazione?.messageBold ? (
                  <><strong>{avvisoPianificazione.messageBold}</strong>{avvisoPianificazione.message ? ` ${avvisoPianificazione.message}` : ''}</>
                ) : avvisoPianificazione?.message}
              </Text>
              <Button fullWidth size="xs" radius="sm" style={{ backgroundColor: '#002147', marginTop: '8px' }} onClick={() => setAvvisoPianificazione(null)}>
                Ho capito
              </Button>
            </Stack>
          </Paper>
        </Modal>

        <Modal
            opened={Boolean(erroreSimulatore)}
            onClose={() => setErroreSimulatore('')}
            centered
            withCloseButton={false}
            zIndex={100001}
            overlayProps={{ backgroundOpacity: 0.7, blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff' },
              body: { backgroundColor: '#ffffff' }
            }}
        >
          <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
            <Stack align="center" gap="md">
              <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto' }} />
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#fee2e2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 800 }}>!</div>
              <Title order={4} c="#8f1d1d">Operazione non riuscita</Title>
              <Text size="sm" c="dimmed" ta="center" maw={320}>{erroreSimulatore}</Text>
              <Button fullWidth radius="sm" color="red" onClick={() => setErroreSimulatore('')}>Chiudi</Button>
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
                  SÃ¬, avvia la corsa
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

                <div>
                  <Text size="sm" fw={600} c="#002147" mb={6}>Livello di affollamento</Text>
                  <Group grow gap="xs">
                    <Button
                        size="xs"
                        color="green"
                        variant={livelloAffollamento === 'verde' ? 'filled' : 'light'}
                        disabled={busSelezionati.length === 0 || isProcessing}
                        onClick={() => aggiornaAffollamento('verde')}
                    >
                      Non affollato
                    </Button>
                    <Button
                        size="xs"
                        color="yellow"
                        variant={livelloAffollamento === 'giallo' ? 'filled' : 'light'}
                        disabled={busSelezionati.length === 0 || isProcessing}
                        onClick={() => aggiornaAffollamento('giallo')}
                    >
                      Affollato
                    </Button>
                    <Button
                        size="xs"
                        color="red"
                        variant={livelloAffollamento === 'rosso' ? 'filled' : 'light'}
                        disabled={busSelezionati.length === 0 || isProcessing}
                        onClick={() => aggiornaAffollamento('rosso')}
                    >
                      Molto affollato
                    </Button>
                  </Group>
                  {livelloAffollamento && (
                      <Text size="xs" c="dimmed" mt={6} ta="center">
                        Livello selezionato: <strong>{livelloAffollamento === 'verde' ? 'Non affollato' : livelloAffollamento === 'giallo' ? 'Affollato' : 'Molto affollato'}</strong>
                      </Text>
                  )}
                </div>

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
                      variant={turnoEsattoSalvato || turnoProgrammato === fingerprintTurno ? 'light' : 'filled'}
                      color="#002147"
                      onClick={programmaTurno}
                      disabled={simulatoreRunning || isProcessing || isLoadingDati}
                      loading={isProcessing}
                  >
                    {turnoEsattoSalvato || turnoProgrammato === fingerprintTurno ? 'Turno programmato' : 'Programma turno'}
                  </Button>
                  {turniSalvati
                      .filter(turno => busSelezionati.includes(String(turno.idBus))
                          && new Date(turno.oraFine).getTime() > oraAttualeMs)
                      .map(turno => (
                          <Paper key={turno.idTurno} p="xs" radius="sm" withBorder>
                            <Group justify="space-between" wrap="nowrap" gap="xs">
                              <Text size="xs" c="#495057">
                                Bus {turno.idBus} Â· {turno.codiceLinea} Â· {new Date(turno.oraInizio).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}
                              </Text>
                              <Button
                                  size="xs"
                                  color="red"
                                  variant="light"
                                  disabled={isProcessing || turno.avviato || new Date(turno.oraInizio).getTime() <= oraAttualeMs}
                                  onClick={() => cancellaTurno(turno.idTurno)}
                              >
                                Cancella Turno
                              </Button>
                            </Group>
                          </Paper>
                      ))}
                </div>
              </Stack>
            </Paper>

            <div>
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
                  <Text size="xs" mt="xs" ta="center" style={{ color: '#9a6700', background: '#fff8db', border: '1px solid #f2d675', borderRadius: 8, padding: '8px 10px', lineHeight: 1.35 }}>
                    Seleziona almeno un bus e un tracciato per avviare.
                  </Text>
              )}
            </div>

          </Stack>
        </Drawer>

        {splashVisibile && (
            <SplashScreen onFinished={handleSplashFinished} />
        )}


        <Modal
            opened={profileModalOpened}
            onClose={() => setProfileModalOpened(false)}
            centered
            size="680"
            withCloseButton
            zIndex={99999}
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff', borderRadius: '14px' },
              header: { backgroundColor: '#ffffff' },
              body: { backgroundColor: '#ffffff' }
            }}
        >
          <Paper p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
            <Group align="flex-start" grow wrap="nowrap" gap="xl">
              <Stack align="flex-start" justify="space-between" style={{ minWidth: '210px', maxWidth: '220px', minHeight: '390px' }}>
                <Stack align="flex-start" gap="sm">
                  <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain' }} />
                  <Title order={4} c="#002147" fw={700}>{`Benvenuto ${userName || ''}, sul tuo profilo!`}</Title>
                  <Text size="sm" c="dimmed" style={{ lineHeight: 1.5 }}>
                    Gestisci le informazioni del tuo profilo e le impostazioni di accesso.
                  </Text>
                </Stack>
                <Stack gap="sm" align="flex-start">
                  <ProfileMinimalItem type="identity" label="Identità" />
                  <ProfileMinimalItem type="password" label="Password" />
                  <ProfileMinimalItem type="save" label="Salva" />
                </Stack>
                <Text size="xs" c="dimmed" style={{ lineHeight: 1.5 }}>
                  Le modifiche verranno applicate <strong>immediatamente</strong> dopo la conferma.
                </Text>
              </Stack>

              <Stack style={{ flex: 1 }} gap="md">
                <TextInput
                    label="Nome"
                    placeholder="Inserisci il tuo nome"
                    value={profileName}
                    onChange={(e) => setProfileName(e.currentTarget.value)}
                    maxLength={50}
                    description={`${50 - profileName.length} caratteri rimanenti`}
                    required
                    size="md"
                />
                <TextInput
                    label="Cognome"
                    placeholder="Inserisci il tuo cognome"
                    value={profileSurname}
                    onChange={(e) => setProfileSurname(e.currentTarget.value)}
                    maxLength={60}
                    description={`${60 - profileSurname.length} caratteri rimanenti`}
                    required
                    size="md"
                />
                <PasswordInput
                    label="Nuova password (opzionale)"
                    placeholder="Inserisci una nuova password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.currentTarget.value)}
                    maxLength={30}
                    description={profilePassword ? `${30 - profilePassword.length} caratteri rimanenti` : 'Da 8 a 30 caratteri'}
                    size="md"
                />

                <Group grow mt="sm">
                  <Button variant="default" radius="sm" size="md" onClick={() => setProfileModalOpened(false)}>
                    Annulla
                  </Button>
                  <Button
                    radius="sm"
                    size="md"
                    style={{ backgroundColor: '#002147', minWidth: '145px', whiteSpace: 'nowrap' }}
                    onClick={handleSalvaProfilo}
                    loading={profileSaving}
                  >
                    {profileSaving ? 'Salva' : 'Salva'}
                  </Button>
                </Group>
              </Stack>
            </Group>
          </Paper>
        </Modal>

        <Modal
            opened={profileConfirmOpened}
            onClose={() => setProfileConfirmOpened(false)}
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
              <Title order={4} c="#002147" fw={600}>Conferma modifica profilo</Title>
              <Text size="xs" c="dimmed" ta="center" maw={300} style={{ lineHeight: '1.4' }}>
                Sei sicuro di voler aggiornare le informazioni del profilo? Le modifiche verranno applicate <strong>immediatamente</strong>. Verrai <strong>disconnesso</strong> e dovrai <strong>riconnetterti</strong> per visualizzarle.
              </Text>
              <Group grow w="100%" mt="xs">
                <Button size="xs" radius="sm" variant="default" onClick={() => setProfileConfirmOpened(false)}>
                  Annulla
                </Button>
                <Button
                    size="xs"
                    radius="sm"
                    style={{ backgroundColor: '#002147' }}
                    onClick={confermaSalvaProfilo}
                >
                  Conferma
                </Button>
              </Group>
            </Stack>
          </Paper>
        </Modal>

        <Modal
            opened={profileSuccessOpened}
            onClose={() => setProfileSuccessOpened(false)}
            centered
            zIndex={99999}
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{
              content: { backgroundColor: '#ffffff', opacity: 1, backdropFilter: 'none' },
              body: { backgroundColor: '#ffffff', opacity: 1 }
            }}
        >
          <Paper p="xl" radius="md" style={{ textAlign: 'center' }}>
            <Stack align="center" spacing="md">
              <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto' }} />
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#d1e7dd', color: '#0f5132', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f5132" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <Title order={4} c="#0f5132">Profilo aggiornato</Title>
              <Text size="sm" c="dimmed" ta="center" maw={320}>
                Le modifiche sono state effettuate con successo. Adesso puoi riaccedere.
              </Text>
              <Button fullWidth radius="sm" style={{ backgroundColor: '#002147' }} onClick={() => {
                setProfileSuccessOpened(false);
                setLoginModalOpened(true);
              }}>
                Riaccedi
              </Button>
            </Stack>
          </Paper>
        </Modal>
      </MantineProvider>
  );
}

function App() {
  return (
      <LinesProvider>
        <BusProvider>
          <AppContent />
        </BusProvider>
      </LinesProvider>
  );
}

export default App;

