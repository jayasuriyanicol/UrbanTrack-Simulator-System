import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import FleetSidebar from './components/FleetSidebar';
import SplashScreen from './components/SplashScreen';
const FleetGallery = lazy(() => import('./components/FleetGallery'));
import HomeSimulatore from './components/HomeSimulatore';
import Login from './components/Login';
import { MantineProvider, Modal, Loader, Stack, Text, Paper, Title, Drawer, Button, Group, Badge, MultiSelect, Select, Tooltip, TextInput, PasswordInput, Table } from '@mantine/core';
import { BusProvider } from './context/BusContext';
import { useBus } from './context/BusContext';
import { LinesProvider } from './context/LinesContext';
import { API_BASE_URL, API_BUS_URL } from './constants/appConstants';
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
  const { setCrowdLevel, buses, changeSelectedBus, clearSelectedBus } = useBus();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [loginModalOpened, setLoginModalOpened] = useState(false);
  const [avvisoPianificazione, setAvvisoPianificazione] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [splashVisibile, setSplashVisibile] = useState(
    !window.location.pathname.includes('/verify-email')
  );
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
  const [activeBusIds, setActiveBusIds] = useState([]);
  const [pausedBusIds, setPausedBusIds] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [erroreSimulatore, setErroreSimulatore] = useState('');
  const [livelloAffollamento, setLivelloAffollamento] = useState(null);
  const [turniSalvati, setTurniSalvati] = useState([]);
  const [oraAttualeMs, setOraAttualeMs] = useState(0);
  const [activeBusStarts, setActiveBusStarts] = useState({});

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
  const [turnoInModificaId, setTurnoInModificaId] = useState(null);
  const [turnoBusOriginaleId, setTurnoBusOriginaleId] = useState(null);
  const [confermaAvvioSenzaTurno, setConfermaAvvioSenzaTurno] = useState(false);
  const [modalArrestoBus, setModalArrestoBus] = useState(false);
  const [tipoArresto, setTipoArresto] = useState('deposito');
  const [riapriPannelloDopoArresto, setRiapriPannelloDopoArresto] = useState(false);
  const [riapriTabellaDopoOperazione, setRiapriTabellaDopoOperazione] = useState(false);
  const [busArrestoTarget, setBusArrestoTarget] = useState([]);
  const [modalCorse, setModalCorse] = useState(false);
  const [modalModificaTurno, setModalModificaTurno] = useState(false);
  const [corseInterrotte, setCorseInterrotte] = useState([]);
  const [modalRecuperoCorsa, setModalRecuperoCorsa] = useState(false);
  const [firmaRecuperoGestito, setFirmaRecuperoGestito] = useState('');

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
  const validaDataTurno = () => {
    if (!dataTurno || dataTurno < oggiIso || dataTurno > domaniIso) {
      setAvvisoPianificazione({
        title: 'Data non consentita',
        message: (
            <>
              I turni possono essere programmati{' '}
              <strong>esclusivamente per oggi o per domani.</strong>
            </>
        )
      });
      return false;
    }
    return true;
  };
  const lineaSelezionata = opzioniPercorso.find(percorso => percorso.value === percorsoSelezionato);
  const fingerprintTurno = JSON.stringify({
    bus: [...busSelezionati].sort(),
    idLinea: lineaSelezionata?.idLinea,
    data: dataTurno,
    inizio: orarioInizioTurno,
    fine: orarioFineTurno
  });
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
  const adessoMs = oraAttualeMs || 0;
  const turniFuturi = turniSalvati.filter(turno => !turno.avviato && new Date(turno.oraFine).getTime() > adessoMs);
  const idsMonitoratiTabella = [...new Set([
    ...busSelezionati.map(id => Number(id)),
    ...activeBusIds.map(id => Number(id)),
    ...pausedBusIds.map(id => Number(id))
  ])].filter(id => Number.isFinite(id));
  const chiaveMonitoratiTabella = [...idsMonitoratiTabella].sort((a, b) => a - b).join(',');
  const busLivePerId = new Map((Array.isArray(buses) ? buses : []).map(bus => [Number(bus.idBus), bus]));

  const codiceLineaDaBusLive = (idBus) => {
    const busLive = busLivePerId.get(Number(idBus));
    if (!busLive?.posizione) return '';
    if (busLive.posizione.codiceLineaAttiva) return String(busLive.posizione.codiceLineaAttiva);
    if (busLive.posizione.idLineaAttiva != null) {
      const linea = opzioniPercorso.find(item => String(item.idLinea) === String(busLive.posizione.idLineaAttiva));
      if (linea?.codiceLinea) return linea.codiceLinea;
    }
    return '';
  };

  const apriBusSuMappa = (idBus) => {
    const idNumerico = Number(idBus);
    if (!idNumerico) return;
    setSezioneAttiva('mappa');
    setPannelloOperativoAperto(false);
    setModalCorse(false);
    changeSelectedBus(idNumerico);
  };

  const apriModalArrestoBus = (idsBus) => {
    const idsValidi = (Array.isArray(idsBus) ? idsBus : [idsBus])
      .map(id => Number(id))
      .filter(id => Number.isFinite(id));
    if (idsValidi.length === 0) return;
    setRiapriTabellaDopoOperazione(modalCorse);
    setRiapriPannelloDopoArresto(pannelloOperativoAperto);
    setModalCorse(false);
    setPannelloOperativoAperto(false);
    setBusArrestoTarget(idsValidi);
    setTipoArresto('deposito');
    requestAnimationFrame(() => requestAnimationFrame(() => setModalArrestoBus(true)));
  };

  const chiudiModalArresto = () => {
    setModalArrestoBus(false);
    if (riapriPannelloDopoArresto) {
      setPannelloOperativoAperto(true);
      setRiapriPannelloDopoArresto(false);
    }
  };

  const riapriTabellaQuandoPossibile = () => {
    if (!riapriTabellaDopoOperazione) return;
    setRiapriTabellaDopoOperazione(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setModalCorse(true)));
  };

  useEffect(() => {
    const isFleetReset = sessionStorage.getItem('ripristino_flotta') === 'true';
    const launchParams = new URL(window.location.href).searchParams;
    const forceLogoutOnStart = String(import.meta.env.VITE_FORCE_LOGOUT_ON_START).toLowerCase() === 'true';
    const isLaunchStart = forceLogoutOnStart
      || launchParams.get('urbantrack_launch') === '1';

    if (isLaunchStart) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_surname');

      const urlPulita = new URL(window.location.href);
      urlPulita.searchParams.delete('urbantrack_launch');
      window.history.replaceState({}, document.title, urlPulita.pathname + urlPulita.search + urlPulita.hash);
    }

    let token = isLaunchStart ? null : localStorage.getItem('jwt_token');
    if (token) {
      try {
        const payloadBase64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(payloadBase64));
        if (payload.exp && payload.exp * 1000 <= Date.now()) {
          token = null;
          localStorage.removeItem('jwt_token');
          localStorage.removeItem('user_email');
          localStorage.removeItem('user_role');
          localStorage.removeItem('user_name');
          localStorage.removeItem('user_surname');
        }
      } catch {
        token = null;
        localStorage.removeItem('jwt_token');
      }
    }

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

    if (window.location.pathname.includes('/reset-password')
        || window.location.pathname.includes('/verify-email')) {
      setLoginModalOpened(true);
    }

    if (isFleetReset) {
      setSplashVisibile(false);
      setSezioneAttiva('mappa');
      setPannelloOperativoAperto(true);
      window.setTimeout(() => sessionStorage.removeItem('ripristino_flotta'), 1500);
    }
  }, []);

  const fetchDatiDalDB = async () => {
    setIsLoadingDati(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // *Load the buses from the BE
      const resBus = await fetch(API_BUS_URL, { headers });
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
      const resLinee = await fetch(`${API_BASE_URL}/linee`, { headers });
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

  const caricaTurniSalvati = async (idsBus = busSelezionati) => {
    if (idsBus.length === 0) {
      setTurniSalvati([]);
      return [];
    }

    const token = localStorage.getItem('jwt_token');
    const risultati = await Promise.all(idsBus.map(async idBus => {
      const response = await fetch(`${API_BUS_URL}/${idBus}/dettagli`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(`Non è stato possibile recuperare i turni del bus ${idBus}.`);
      const dettagli = await response.json();
      return (dettagli?.programmazioneProssimeOre || []).map(turno => ({
        ...turno,
        idBus: Number(idBus)
      }));
    }));
    const turni = risultati.flat();
    setTurniSalvati(turni);
    return turni;
  };

  const caricaTuttiTurniSalvati = useCallback(async () => {
    const token = localStorage.getItem('jwt_token');
    const responseBus = await fetch(API_BUS_URL, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!responseBus.ok) throw new Error('Impossibile recuperare l’anagrafe bus.');
    const busDb = await responseBus.json();

    const risultati = await Promise.all(busDb.map(async bus => {
      const idBus = Number(bus.idBus != null ? bus.idBus : bus.id);
      if (!Number.isFinite(idBus)) return [];
      const response = await fetch(`${API_BUS_URL}/${idBus}/dettagli`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) return [];
      const dettagli = await response.json();
      return (dettagli?.programmazioneProssimeOre || []).map(turno => ({ ...turno, idBus }));
    }));

    const turni = risultati.flat();
    setTurniSalvati(turni);
    return turni;
  }, []);

  useEffect(() => {
    if (pannelloOperativoAperto) {
      const tokenStatus = localStorage.getItem('jwt_token');
      fetch(`${API_BASE_URL}/simulatore/status`, {
        headers: { 'Authorization': `Bearer ${tokenStatus}` }
      })
          .then(res => res.json())
          .then(data => {
            setSimulatoreRunning(data.isRunning);
            setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
            setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
            setActiveBusStarts(data.activeBusStarts && typeof data.activeBusStarts === 'object' ? data.activeBusStarts : {});
          })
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
        const response = await fetch(`${API_BASE_URL}/simulatore/status`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error(`Stato simulatore: ${response.status}`);
        const data = await response.json();
        if (attivo) {
          setSimulatoreRunning(data.isRunning);
          setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
          setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
          setActiveBusStarts(data.activeBusStarts && typeof data.activeBusStarts === 'object' ? data.activeBusStarts : {});
        }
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
    if (!isAuthenticated || sezioneAttiva !== 'mappa') {
      return undefined;
    }
    let attivo = true;
    const controllaCorseInterrotte = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        const response = await fetch(`${API_BASE_URL}/simulatore/status`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!attivo) return;
        const ids = Array.isArray(data.interruptedRuns)
          ? data.interruptedRuns.map(corsa => Number(corsa.idBus)).filter(Number.isFinite)
          : [];
        const firma = ids.slice().sort((a, b) => a - b).join(',');
        setCorseInterrotte(ids);
        if (firma && firma !== firmaRecuperoGestito) setModalRecuperoCorsa(true);
      } catch (error) {
        console.error('Errore controllo corse interrotte:', error);
      }
    };
    controllaCorseInterrotte();
    const timer = setInterval(controllaCorseInterrotte, 5000);
    return () => { attivo = false; clearInterval(timer); };
  }, [isAuthenticated, sezioneAttiva, firmaRecuperoGestito]);

  useEffect(() => {
    if (!pannelloOperativoAperto) return undefined;
    caricaTuttiTurniSalvati().catch(error => {
      console.error('Errore nel recupero dei turni salvati:', error);
    });
    return undefined;
  }, [pannelloOperativoAperto, caricaTuttiTurniSalvati, chiaveMonitoratiTabella]);

  useEffect(() => {
    if (!pannelloOperativoAperto || !chiaveMonitoratiTabella) return undefined;
    const timer = setInterval(() => {
      caricaTuttiTurniSalvati().catch(error => {
        console.error('Aggiornamento dei turni salvati non riuscito:', error);
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [pannelloOperativoAperto, caricaTuttiTurniSalvati, chiaveMonitoratiTabella]);

  const validaPianificazioneTurno = () => {
    if (busSelezionati.length === 0 || !lineaSelezionata?.idLinea) {
      setAvvisoPianificazione({ title: 'Selezione incompleta', message: 'Seleziona almeno un autobus e un tracciato prima di programmare il turno.' });
      return false;
    }
    if (!dataTurno) {
      setAvvisoPianificazione({
        title: 'Data mancante',
        message: 'Seleziona o inserisci la data del turno.'
      });
      return false;
    }
    if (dataTurno < oggiIso || dataTurno > domaniIso) {
      setAvvisoPianificazione({
        title: 'Data non consentita',
        message: (
          <>
            I turni possono essere programmati{' '}
            <strong>esclusivamente per oggi o per domani.</strong>
          </>
        )
      });
      return false;
    }
    if (!orarioInizioTurno || !orarioFineTurno) {
      setAvvisoPianificazione({
        title: 'Orari incompleti',
        message: 'Inserisci sia l’orario di inizio sia l’orario di fine del turno.'
      });
      return false;
    }
    const inizioTurno = new Date(`${dataTurno}T${orarioInizioTurno}:00`);
    const fineTurno = new Date(`${dataTurno}T${orarioFineTurno}:00`);
    if (Number.isNaN(inizioTurno.getTime()) || Number.isNaN(fineTurno.getTime())) {
      setAvvisoPianificazione({ title: 'Orari non validi', message: 'Inserisci orari nel formato corretto.' });
      return false;
    }
    if (inizioTurno.getTime() <= oraAttualeMs) {
      setAvvisoPianificazione({ title: 'Inizio non valido', message: 'L’orario di inizio deve essere nel futuro.' });
      return false;
    }
    if (fineTurno <= inizioTurno) {
      setAvvisoPianificazione({ title: 'Fine non valida', message: 'L’orario di fine deve essere successivo all’orario di inizio.' });
      return false;
    }

    for (const busId of busSelezionati) {
      const avvioIso = activeBusStarts[String(Number(busId))];
      if (!avvioIso) continue;
      const primoAvvioConsentito = new Date(avvioIso).getTime() + (15 * 60 * 1000);
      if (inizioTurno.getTime() < primoAvvioConsentito) {
        const orarioMinimo = new Date(primoAvvioConsentito).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
        setAvvisoPianificazione({
          title: 'Pianificazione non disponibile',
          message: `Il bus ${busId} è già in corsa. Una nuova corsa può partire dalle ${orarioMinimo}, cioè 15 minuti dopo l'avvio effettivo.`
        });
        return false;
      }
    }

    return true;
  };

  const programmaTurno = async () => {
    if (!validaPianificazioneTurno()) return;
    setIsProcessing(true);
    setErroreSimulatore('');
    try {
      const token = localStorage.getItem('jwt_token');
      const payload = {
        idBus: Number(busSelezionati[0]),
        idLinea: lineaSelezionata.idLinea,
        dataTurno,
        oraInizio: `${dataTurno}T${orarioInizioTurno}:00`,
        oraFine: `${dataTurno}T${orarioFineTurno}:00`
      };

      for (const busId of busSelezionati) {
        const response = await fetch(turnoInModificaId
          ? `${API_BASE_URL}/turni/${turnoInModificaId}`
          : `${API_BASE_URL}/turni/salva`, {
          method: turnoInModificaId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ ...payload, idBus: Number(busId) })
        });
        if (!response.ok) {
          const detail = await response.text();
          throw new Error(detail || 'Impossibile salvare il turno nel database.');
        }
      }

      if (turnoInModificaId) {
        const idsAggiornamento = [...new Set([
          Number(busSelezionati[0]),
          turnoBusOriginaleId ? Number(turnoBusOriginaleId) : null
        ].filter(Number.isFinite))];
        await caricaTurniSalvati(idsAggiornamento);
      } else {
        await caricaTurniSalvati(busSelezionati);
      }
      setAvvisoPianificazione({
        title: turnoInModificaId ? 'Turno modificato' : 'Turno programmato',
        message: turnoInModificaId
          ? 'La pianificazione è stata aggiornata correttamente.'
          : 'Il turno è visibile alle fermate e partirà automaticamente all’orario impostato.'
      });
      if (turnoInModificaId) {
        setTurnoInModificaId(null);
        setTurnoBusOriginaleId(null);
      } else {
        resetCampiTurno();
      }
      return true;
    } catch (error) {
      setAvvisoPianificazione({ title: 'Errore di pianificazione', message: error.message || 'Impossibile salvare il turno nel database.' });
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const arrestaBusConfermati = async () => {
    const target = busArrestoTarget.length > 0 ? busArrestoTarget : busSelezionati.map(id => Number(id));
    if (target.length === 0) return;
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const endpoint = tipoArresto === 'deposito'
        ? `${API_BASE_URL}/simulatore/stop-bus`
        : `${API_BASE_URL}/simulatore/pause-bus`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ busIds: target.join(',') })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Impossibile arrestare i bus selezionati.');
      setSimulatoreRunning(Boolean(data.isRunning));
      setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
      setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
      setModalArrestoBus(false);
      setBusArrestoTarget([]);
      if (riapriPannelloDopoArresto) {
        setPannelloOperativoAperto(true);
        setRiapriPannelloDopoArresto(false);
      }
      setAvvisoPianificazione({
        title: tipoArresto === 'deposito' ? 'Bus fermati e fuori servizio' : 'Corsa sospesa',
        message: tipoArresto === 'deposito'
          ? 'I bus selezionati sono stati arrestati e riportati fuori servizio.'
          : 'I bus selezionati sono stati bloccati all’ultima posizione. La ripresa è disponibile entro 10 minuti.'
      });
    } catch (error) {
      setErroreSimulatore(error.message || 'Impossibile arrestare i bus selezionati.');
      if (riapriPannelloDopoArresto) {
        setPannelloOperativoAperto(true);
        setRiapriPannelloDopoArresto(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const arrestaTutteLeCorse = async () => {
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch(`${API_BASE_URL}/simulatore/stop`, {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setSimulatoreRunning(Boolean(data.isRunning));
      setActiveBusIds([]);
      setPausedBusIds([]);
      setAvvisoPianificazione({ title: 'Corse arrestate', message: 'Tutte le corse attive sono state arrestate.' });
    } catch (error) {
      setErroreSimulatore(error.message || 'Impossibile arrestare tutte le corse.');
    } finally {
      setIsProcessing(false);
    }
  };

  const riprendiBusDaTabella = async (idsBus) => {
    const idsValidi = (Array.isArray(idsBus) ? idsBus : [idsBus]).map(Number).filter(Number.isFinite);
    if (idsValidi.length === 0) return;
    setRiapriTabellaDopoOperazione(modalCorse);
    setModalCorse(false);
    setIsProcessing(true);
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch(`${API_BASE_URL}/simulatore/resume-bus`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ busIds: idsValidi.join(',') })
      });
      const data = await response.json();
      if (!response.ok || String(data.message || '').startsWith('ERRORE')) {
        throw new Error('Impossibile riprendere la corsa sospesa. Controlla i log del server.');
      }
      setSimulatoreRunning(Boolean(data.isRunning));
      setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
      setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
      const corsaAncoraAttiva = (Array.isArray(data.activeBusIds) ? data.activeBusIds : [])
        .some(idBus => idsValidi.includes(Number(idBus)));
      setAvvisoPianificazione(corsaAncoraAttiva
        ? { title: 'Corsa ripresa', message: 'Il bus sospeso ha ripreso il movimento.' }
        : { title: 'Corsa completata', message: 'Il bus era già arrivato alla fine del tracciato.' });
    } catch (error) {
      setErroreSimulatore('Impossibile riprendere la corsa sospesa. Riprova oppure contatta l’amministratore.');
    } finally {
      setIsProcessing(false);
    }
  };

  const avviaCorsa = async () => {
    setIsProcessing(true);
    setErroreSimulatore('');
    try {
      const token = localStorage.getItem('jwt_token');
      const response = await fetch(`${API_BASE_URL}/simulatore/start`, {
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
      setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : activeBusIds);
    } catch (error) {
      console.error('Errore durante l’avvio della corsa:', error);
      setErroreSimulatore(error.message || 'Errore di comunicazione con il server.');
    } finally {
      setIsProcessing(false);
    }
  };

  const verificaTurniSelezionati = async () => {
    try {
      const token = localStorage.getItem('jwt_token');
      const dettagli = await Promise.all(busSelezionati.map(async busId => {
        const response = await fetch(`${API_BUS_URL}/${busId}/dettagli`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error(`Non è stato possibile verificare la programmazione del bus ${busId}.`);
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
          .filter(turno => new Date(turno.oraFine).getTime() > oraAttualeMs)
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
      const response = await fetch(`${API_BASE_URL}/turni/cancella`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify([idTurno])
      });
      if (!response.ok) {
        const dettaglio = await response.text();
        throw new Error(dettaglio || 'Impossibile cancellare il turno programmato.');
      }
      await caricaTurniSalvati(idsMonitoratiTabella.length > 0 ? idsMonitoratiTabella : busSelezionati);
      setTurnoProgrammato('');
      setAvvisoPianificazione({ title: 'Turno cancellato', message: 'La corsa programmata è stata annullata.' });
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
          message: error.message || 'Non è stato possibile verificare i turni salvati. Riprova prima di avviare.'
        });
        return;
      }
      if (verifica.corrisponde && (
        verifica.inizio > oraAttualeMs + (15 * 60 * 1000)
        || verifica.inizio < oraAttualeMs - (15 * 60 * 1000)
      )) {
        const troppoAnticipato = verifica.inizio > oraAttualeMs + (15 * 60 * 1000);
        setAvvisoPianificazione({
          title: troppoAnticipato ? 'Turno non ancora iniziato' : 'Finestra di avvio scaduta',
          message: troppoAnticipato
            ? `Il bus partirà automaticamente alle ${new Date(verifica.inizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. L'avvio manuale sarà disponibile entro 15 minuti dall'orario previsto.`
            : `La finestra consentita per avviare questo turno è terminata alle ${new Date(verifica.inizio + (15 * 60 * 1000)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
        });
        return;
      }
      if (!verifica.corrisponde && verifica.riservazione) {
        setAvvisoPianificazione({
          title: 'Bus già programmato',
          message: `Il bus ${verifica.riservazione.idBus} è riservato alla linea ${verifica.riservazione.codiceLinea} dalle ${new Date(verifica.riservazione.oraInizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Seleziona i dati del turno salvato.`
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
      const response = await fetch(`${API_BASE_URL}/simulatore/stop`, {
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
          message: 'Il simulatore è stato arrestato correttamente.'
        });
      }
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

      const response = await fetch(`${API_BASE_URL}/simulatore/reset-bus`, {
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
        message: 'La flotta è stata riportata allo stato iniziale. La pagina verrà aggiornata.'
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
    if (!isAuthenticated) {
      setAvvisoPianificazione({ title: 'Accesso riservato', message: 'Verifica il tuo account ed effettua l’accesso per aprire la Control Room.' });
      return;
    }
    clearSelectedBus();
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
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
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
        messageBold: 'Il nome è obbligatorio.',
        message: 'Lo spazio vuoto o una stringa composta solo da spazi non è valida.'
      });
      return;
    }
    if (!cognome) {
      setAvvisoPianificazione({
        title: 'Modifica non consentita',
        messageBold: 'Il cognome è obbligatorio.',
        message: 'Lo spazio vuoto o una stringa composta solo da spazi non è valida.'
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
      setAvvisoPianificazione({ title: 'Nome troppo lungo', messageBold: 'Il nome può contenere al massimo 50 caratteri.', message: '' });
      return;
    }
    if (cognome.length > 60) {
      setAvvisoPianificazione({ title: 'Cognome troppo lungo', messageBold: 'Il cognome può contenere al massimo 60 caratteri.', message: '' });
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
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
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

  const resetCampiTurno = () => {
    setBusSelezionati([]);
    setPercorsoSelezionato(null);
    setOrarioInizioTurno('');
    setOrarioFineTurno('');
    setDataTurno(oggiIso);
    setTurnoInModificaId(null);
    setTurnoBusOriginaleId(null);
    setTurnoProgrammato('');
  };

  const caricaTurnoPerModifica = (turno, apriModale = false) => {
    if (turno.avviato || new Date(turno.oraInizio).getTime() <= oraAttualeMs) return;
    setTurnoInModificaId(turno.idTurno);
    setTurnoBusOriginaleId(Number(turno.idBus));
    setBusSelezionati([String(turno.idBus)]);
    const percorso = opzioniPercorso.find(option => String(option.idLinea) === String(turno.idLinea));
    setPercorsoSelezionato(percorso?.value || null);
    const inizio = new Date(turno.oraInizio);
    const fine = new Date(turno.oraFine);
    setDataTurno(formattaDataLocale(inizio));
    setOrarioInizioTurno(`${String(inizio.getHours()).padStart(2, '0')}:${String(inizio.getMinutes()).padStart(2, '0')}`);
    setOrarioFineTurno(`${String(fine.getHours()).padStart(2, '0')}:${String(fine.getMinutes()).padStart(2, '0')}`);
    if (apriModale) {
      setModalCorse(false);
      setModalModificaTurno(true);
    }
  };

  const renderContenutoPrincipale = () => (
      <div style={{ position: 'relative', height: '100%' }}>
        <div style={{ display: sezioneAttiva === 'mappa' ? 'block' : 'none', height: '100%' }}>
          <MapView isActive={sezioneAttiva === 'mappa' && !pannelloOperativoAperto} />
        </div>

        {/* CONTROL ROOM BUTTON */}
        {isAuthenticated && sezioneAttiva === 'mappa' && !pannelloOperativoAperto && (
            <Button
                className="urbantrack-control-room-button"
                onClick={() => {
                  clearSelectedBus();
                  setPannelloOperativoAperto(true);
                }}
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

        <style>{`
          @media (max-width: 48em) {
            .urbantrack-control-room-button {
              top: auto !important;
              right: 12px !important;
              bottom: 16px !important;
              transform: none !important;
              width: auto !important;
              height: 44px !important;
              border-radius: 22px !important;
              padding: 0 14px !important;
            }
            .urbantrack-control-room-button > div {
              flex-direction: row !important;
            }
            .urbantrack-control-room-button span {
              writing-mode: horizontal-tb !important;
              transform: none !important;
            }
          }
        `}</style>

        {sezioneAttiva === 'flotta' && (
            <Suspense fallback={<Loader style={{ position: 'absolute', inset: 0, margin: 'auto' }} />}>
                <FleetGallery />
            </Suspense>
        )}
        {sezioneAttiva === 'simulatore' && (
            <HomeSimulatore
                onVaiAllaMappa={() => setSezioneAttiva('mappa')}
                isLoggedIn={isAuthenticated}
                isAdmin={isAuthenticated}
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
            onCambiaSezione={(sezione) => {
              clearSelectedBus();
              setPannelloOperativoAperto(false);
              setSezioneAttiva(sezione);
            }}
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
            onClose={() => {
              setAvvisoPianificazione(null);
              riapriTabellaQuandoPossibile();
            }}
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
              <Button fullWidth size="xs" radius="sm" style={{ backgroundColor: '#002147', marginTop: '8px' }} onClick={() => {
                setAvvisoPianificazione(null);
                riapriTabellaQuandoPossibile();
              }}>
                Ho capito
              </Button>
            </Stack>
          </Paper>
        </Modal>

        <Modal
            opened={Boolean(erroreSimulatore)}
            onClose={() => {
              setErroreSimulatore('');
              riapriTabellaQuandoPossibile();
            }}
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
              <Button fullWidth radius="sm" color="red" onClick={() => {
                setErroreSimulatore('');
                riapriTabellaQuandoPossibile();
              }}>Chiudi</Button>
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
              <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain' }} />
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
            keepMounted={false}
        >
          <Stack spacing="xl" mt="md">

            {simulatoreRunning ? (
                <Paper p="md" radius="md" style={{ backgroundColor: '#eefcf5', borderLeft: '4px solid #2b8a3e' }}>
                  <Group wrap="nowrap" align="flex-start">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2b8a3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <div>
                      <Text size="sm" fw={700} c="#2b8a3e">Trasmissione Attiva</Text>
                      <Text size="xs" c="#2b8a3e" mt={4} style={{ lineHeight: '1.4' }}>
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
                      <Text size="xs" c="#868e96" mt={4} style={{ lineHeight: '1.4' }}>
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
                  <Button variant="transparent" size="xs" color="blue" onClick={selezionaBusDisponibili} p={0} disabled={isProcessing}>
                    Seleziona Bus disponibili
                  </Button>
                </Group>

                <MultiSelect
                    label="Autobus da monitorare"
                    placeholder={isLoadingDati ? "Caricamento in corso ..." : "Seleziona uno o piu' mezzi"}
                    data={opzioniBus}
                    value={busSelezionati}
                    onChange={setBusSelezionati}
                    disabled={isProcessing || isLoadingDati}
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
                    disabled={isProcessing || isLoadingDati}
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
                      onBlur={validaDataTurno}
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
                      disabled={isProcessing || isLoadingDati}
                      loading={isProcessing}
                  >
                    {turnoEsattoSalvato || turnoProgrammato === fingerprintTurno ? 'Turno programmato' : 'Programma turno'}
                  </Button>
                  {/* Modifica e cancellazione disponibili esclusivamente nella tabella orari. */}
                </div>
              </Stack>
            </Paper>

            <div>
              <Group grow>
                <Button
                    variant="filled"
                    color="#002147"
                    onClick={() => toggleSimulatore('start')}
                    disabled={isProcessing || isLoadingDati || busSelezionati.length === 0 || !percorsoSelezionato}
                    loading={isProcessing}
                    leftSection={<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>}
                >
                  Avvia corsa
                </Button>
                <Button variant="light" color="blue" onClick={() => setModalCorse(true)}>Tabella orari</Button>
              </Group>
              <Button
                  fullWidth
                  mt="xs"
                  variant="filled"
                  color="red"
                  onClick={arrestaTutteLeCorse}
                  disabled={isProcessing}
                  loading={isProcessing && simulatoreRunning}
              >
                Arresta tutte le corse
              </Button>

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

              {(busSelezionati.length === 0 || !percorsoSelezionato) && !isLoadingDati && (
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
                <Text size="xs" c="dimmed" style={{ lineHeight:  '1.5' }}>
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

        {modalArrestoBus && createPortal(
          <div
            role="presentation"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2147483646,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
              background: 'rgba(15, 23, 42, 0.82)',
              backdropFilter: 'blur(6px)'
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="modalita-arresto-title"
              style={{
                width: 'min(520px, calc(100vw - 32px))',
                maxHeight: 'calc(100dvh - 32px)',
                overflowY: 'auto',
                borderRadius: 18,
                background: '#ffffff',
                boxShadow: '0 28px 90px rgba(0, 0, 0, 0.45)',
                padding: 24,
                boxSizing: 'border-box'
              }}
            >
              <Stack gap="md">
                <Title id="modalita-arresto-title" order={4} c="#002147">Modalità di arresto</Title>
                <Text size="sm" c="dimmed">Scegli cosa fare con i bus selezionati.</Text>
                <Paper p="md" withBorder radius="md" style={{ cursor: 'pointer', border: tipoArresto === 'deposito' ? '2px solid #002147' : '1px solid #ced4da' }} onClick={() => setTipoArresto('deposito')}>
                  <Title order={5} c="#002147">Rientro definitivo in deposito</Title>
                  <Text size="xs" c="dimmed">La corsa viene annullata e il bus torna fuori servizio.</Text>
                </Paper>
                <Paper p="md" withBorder radius="md" style={{ cursor: 'pointer', border: tipoArresto === 'pausa' ? '2px solid #002147' : '1px solid #ced4da' }} onClick={() => setTipoArresto('pausa')}>
                  <Title order={5} c="#002147">Sospendi corsa temporaneamente</Title>
                  <Text size="xs" c="dimmed">Il bus resta all’ultima posizione per massimo 10 minuti, quindi viene riportato fuori servizio.</Text>
                </Paper>
                <Group grow>
                  <Button variant="default" onClick={() => {
                    setBusArrestoTarget([]);
                    chiudiModalArresto();
                  }}>Annulla</Button>
                  <Button color="red" onClick={arrestaBusConfermati} loading={isProcessing} disabled={isProcessing}>Procedi</Button>
                </Group>
              </Stack>
            </div>
          </div>,
          document.body
        )}

        <Modal
            opened={modalModificaTurno}
            onClose={() => setModalModificaTurno(false)}
            centered
            size="lg"
            zIndex={100002}
            withinPortal
            overlayProps={{ backgroundOpacity: 0.7, blur: 5 }}
            title={<Text fw={700} c="#002147">Modifica corsa programmata</Text>}
        >
          <Stack gap="md">
            <Select
                label="Bus (modificabile)"
                data={opzioniBus}
                value={busSelezionati[0] || null}
                onChange={(value) => setBusSelezionati(value ? [value] : [])}
                searchable
                disabled={isProcessing}
                comboboxProps={{ zIndex: 100020, withinPortal: true }}
            />
            <Select
                label="Tracciato operativo (modificabile)"
                data={opzioniPercorso}
                value={percorsoSelezionato}
                onChange={setPercorsoSelezionato}
                searchable
                disabled={isProcessing}
                comboboxProps={{ zIndex: 100020, withinPortal: true }}
            />
            <Group grow>
              <div>
                <Text size="xs" c="dimmed" mb={4}>Data</Text>
                <input
                    type="date"
                    min={oggiIso}
                    max={domaniIso}
                    value={dataTurno}
                    onChange={(e) => setDataTurno(e.target.value)}
                    onBlur={validaDataTurno}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ced4da' }}
                />
              </div>
              <div>
                <Text size="xs" c="dimmed" mb={4}>Inizio</Text>
                <input
                    type="time"
                    value={orarioInizioTurno}
                    onChange={(e) => setOrarioInizioTurno(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ced4da' }}
                />
              </div>
              <div>
                <Text size="xs" c="dimmed" mb={4}>Fine</Text>
                <input
                    type="time"
                    value={orarioFineTurno}
                    onChange={(e) => setOrarioFineTurno(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ced4da' }}
                />
              </div>
            </Group>
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setModalModificaTurno(false)}>Annulla</Button>
              <Button
                  style={{ backgroundColor: '#002147' }}
                  onClick={async () => {
                    const ok = await programmaTurno();
                    if (ok) setModalModificaTurno(false);
                  }}
                  loading={isProcessing}
                  disabled={isProcessing || !turnoInModificaId}
              >
                Salva modifiche
              </Button>
            </Group>
          </Stack>
        </Modal>

        <Modal
            opened={modalCorse}
            keepMounted={false}
            onClose={() => setModalCorse(false)}
            centered
            size="760"
            radius="lg"
            zIndex={100002}
            withinPortal
            overlayProps={{ backgroundOpacity: 0.72, blur: 5 }}
            styles={{
              content: { background: '#f8fafc', border: '1px solid #e9eef5', boxShadow: '0 24px 80px rgba(0,33,71,.28)' },
              header: { background: '#f8fafc', borderBottom: '1px solid #e9eef5', padding: '18px 20px' },
              body: { padding: '20px' }
            }}
            title={<Group gap="sm"><div style={{ width: 38, height: 38, borderRadius: 10, background: '#eaf0f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#002147' }}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg></div><div><Text fw={800} size="lg" c="#002147">Tabella orari</Text><Text size="xs" c="dimmed">Corse attive e turni pianificati</Text></div></Group>}
        >
          <Group mb="md" grow>
            <Paper p="md" radius="md" style={{ border: '1px solid #dce7df', background: '#f3faf6' }}>
              <Text size="xs" c="dimmed">In esecuzione</Text>
              <Text size="xl" fw={800} c="#2b8a3e">{activeBusIds.length}</Text>
            </Paper>
            <Paper p="md" radius="md" style={{ border: '1px solid #dde4ec', background: '#f6f8fb' }}>
              <Text size="xs" c="dimmed">Pianificate</Text>
              <Text size="xl" fw={800} c="#002147">{turniSalvati.filter(t => new Date(t.oraFine).getTime() > oraAttualeMs).length}</Text>
            </Paper>
          </Group>

          <Paper radius="md" withBorder style={{ overflow: 'hidden' }}>
            <Table striped highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
              <Table.Thead style={{ background: '#eef2f6' }}>
                <Table.Tr>
                  <Table.Th>Bus</Table.Th>
                  <Table.Th>Linea</Table.Th>
                  <Table.Th>Orario</Table.Th>
                  <Table.Th>Stato</Table.Th>
                  <Table.Th style={{ width: 172 }}>Azioni</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {activeBusIds.map(idBus => {
                  const turnoAttivo = turniFuturi.find(t => String(t.idBus) === String(idBus));
                  const codiceLinea = turnoAttivo?.codiceLinea || codiceLineaDaBusLive(idBus) || 'N/D';
                  return (
                    <Table.Tr key={`attivo-${idBus}`} style={{ cursor: 'pointer' }} onClick={() => apriBusSuMappa(idBus)}>
                      <Table.Td><Text fw={700} c="#002147">Bus {idBus}</Text></Table.Td>
                      <Table.Td>{codiceLinea}</Table.Td>
                      <Table.Td>{turnoAttivo ? `${new Date(turnoAttivo.oraInizio).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })} – ${new Date(turnoAttivo.oraFine).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}` : 'In corso'}</Table.Td>
                      <Table.Td><Badge color="green" variant="light">In movimento</Badge></Table.Td>
                      <Table.Td>
                        <Button size="xs" color="red" variant="light" leftSection={<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>} onClick={(event) => { event.stopPropagation(); apriModalArrestoBus([idBus]); }}>Stop</Button>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
                {pausedBusIds.map(idBus => {
                  const turnoSospeso = turniFuturi.find(t => String(t.idBus) === String(idBus));
                  return (
                    <Table.Tr key={`sospeso-${idBus}`} style={{ cursor: 'pointer' }} onClick={() => apriBusSuMappa(idBus)}>
                      <Table.Td><Text fw={700} c="#002147">Bus {idBus}</Text></Table.Td>
                      <Table.Td>{turnoSospeso?.codiceLinea || codiceLineaDaBusLive(idBus) || 'N/D'}</Table.Td>
                      <Table.Td>{turnoSospeso ? `${new Date(turnoSospeso.oraInizio).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })} – ${new Date(turnoSospeso.oraFine).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}` : 'Sospesa'}</Table.Td>
                      <Table.Td><Badge color="orange" variant="light">Sospesa</Badge></Table.Td>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Button size="xs" color="teal" variant="light" onClick={(event) => { event.stopPropagation(); riprendiBusDaTabella([idBus]); }}>Riprendi</Button>
                          <Button size="xs" color="red" variant="light" onClick={(event) => { event.stopPropagation(); apriModalArrestoBus([idBus]); }}>Termina</Button>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
                {turniFuturi.map(turno => (
                  <Table.Tr key={`turno-${turno.idTurno}`} style={{ cursor: 'pointer' }} onClick={() => apriBusSuMappa(turno.idBus)}>
                    <Table.Td><Text fw={700} c="#002147">Bus {turno.idBus}</Text></Table.Td>
                    <Table.Td>{turno.codiceLinea}</Table.Td>
                    <Table.Td>{new Date(turno.oraInizio).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</Table.Td>
                    <Table.Td><Badge color="blue" variant="light">Pianificata</Badge></Table.Td>
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <Button size="xs" variant="filled" disabled style={{ background: '#e9ecef', color: '#868e96', border: '1px solid #dee2e6', cursor: 'not-allowed' }} title="Ripresa disponibile solo per una corsa sospesa">Riprendi</Button>
                        <Button size="xs" variant="light" color="blue" leftSection={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>} onClick={(event) => { event.stopPropagation(); caricaTurnoPerModifica(turno, true); }}>Modifica</Button>
                        <Button size="xs" color="red" variant="light" onClick={(event) => { event.stopPropagation(); cancellaTurno(turno.idTurno); }}>Cancella</Button>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {activeBusIds.length === 0 && pausedBusIds.length === 0 && turniFuturi.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={5} style={{ textAlign: 'center', padding: '32px' }}>
                      <Text size="sm" c="dimmed">Nessuna corsa attiva, sospesa o pianificata.</Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Paper>
        </Modal>

        <Modal
            opened={modalRecuperoCorsa}
            onClose={() => {
              setModalRecuperoCorsa(false);
              setFirmaRecuperoGestito([...corseInterrotte].sort((a, b) => a - b).join(','));
            }}
            centered
            withCloseButton={false}
            size="md"
            zIndex={100011}
            withinPortal
            overlayProps={{ backgroundOpacity: 0.7, color: '#000000', blur: 5 }}
            styles={{ content: { backgroundColor: '#ffffff' }, body: { backgroundColor: '#ffffff' } }}
        >
          <Paper p="xl" radius="md" style={{ backgroundColor: '#ffffff', textAlign: 'center' }}>
            <Stack align="center" gap="md" py="md">
              <img src={logoNavy} alt="UrbanTrack" style={{ height: '46px', width: 'auto', objectFit: 'contain' }} />
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#fff3bf', color: '#9a6700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 800 }}>!</div>
              <Title order={4} c="#002147" fw={600}>Ops! Il sistema è stato fermato all'improvviso...</Title>
              <Text size="xs" c="dimmed" ta="center" maw={330} style={{ lineHeight: 1.5 }}>
                La corsa del bus {corseInterrotte.map(id => `#${id}`).join(', ')} è attualmente ferma all'ultima posizione registrata.
                Scegli cosa fare con questa corsa.
              </Text>
              <Group grow w="100%" mt="xs">
                <Button
                    color="red"
                    variant="light"
                    size="xs"
                    radius="sm"
                    loading={isProcessing}
                    disabled={isProcessing}
                    onClick={async () => {
                      setIsProcessing(true);
                      setModalRecuperoCorsa(false);
                      try {
                        const token = localStorage.getItem('jwt_token');
                        const response = await fetch(`${API_BASE_URL}/simulatore/stop-bus`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                          body: JSON.stringify({ busIds: corseInterrotte.join(',') })
                        });
                        const data = await response.json();
                        if (!response.ok) throw new Error(data.message || 'Impossibile arrestare i bus.');
                        setSimulatoreRunning(Boolean(data.isRunning));
                        setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
                        setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
                        setFirmaRecuperoGestito([...corseInterrotte].sort((a, b) => a - b).join(','));
                        setCorseInterrotte([]);
                        setAvvisoPianificazione({ title: 'Bus fermati', message: 'I bus selezionati sono stati arrestati e riportati fuori servizio.' });
                      } catch (error) {
                        setErroreSimulatore(error.message || 'Impossibile arrestare i bus.');
                      } finally {
                        setIsProcessing(false);
                      }
                    }}
                >
                  Riporta in deposito
                </Button>
                <Button
                    size="xs"
                    radius="sm"
                    style={{ backgroundColor: '#002147' }}
                    loading={isProcessing}
                    disabled={isProcessing}
                    onClick={async () => {
                      setIsProcessing(true);
                      setModalRecuperoCorsa(false);
                      try {
                        const token = localStorage.getItem('jwt_token');
                        const response = await fetch(`${API_BASE_URL}/simulatore/recovery/resume-bus`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                          body: JSON.stringify({ busIds: corseInterrotte.join(',') })
                        });
                        const data = await response.json();
                        if (!response.ok) {
                          throw new Error('Impossibile riprendere la corsa interrotta.');
                        }
                        setSimulatoreRunning(Boolean(data.isRunning));
                        setActiveBusIds(Array.isArray(data.activeBusIds) ? data.activeBusIds.map(Number) : []);
                        setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
                        setFirmaRecuperoGestito([...corseInterrotte].sort((a, b) => a - b).join(','));
                        setCorseInterrotte([]);
                        const corseAncoraAttive = (Array.isArray(data.activeBusIds) ? data.activeBusIds : []).length > 0;
                        setAvvisoPianificazione(corseAncoraAttive
                          ? { title: 'Corsa ripresa', message: 'La corsa riprenderà regolarmente dall’ultima posizione registrata.' }
                          : { title: 'Corsa completata', message: 'Le corse selezionate erano già al termine del tracciato.' });
                      } catch (error) {
                        setErroreSimulatore('Impossibile riprendere la corsa interrotta. Riprova oppure contatta l’amministratore.');
                      } finally {
                        setIsProcessing(false);
                      }
                    }}
                >
                  Riprendi corsa
                </Button>
              </Group>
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
