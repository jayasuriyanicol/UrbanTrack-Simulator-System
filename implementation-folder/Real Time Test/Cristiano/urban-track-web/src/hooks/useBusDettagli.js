import { useEffect, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import { fetchDettagliServizioBus } from '../services/FetchDettagliServizioBus';
import { coordinateValue, getCurrentTrip, getOrderedStops, isGpsFresh, projectPositionOnRoute } from '../utils/realtime';

import crosswayCursorImg from '../assets/image-bus/iveco-crossway-cursor.png';
import skylinerImg from '../assets/image-bus/neoplan-skyliner.png';
import interurbinoImg from '../assets/image-bus/solaris-interurbino-12.png';
import crosswayCngImg from '../assets/image-bus/iveco-crossway-le-cng.png';
import mildHybridImg from '../assets/image-bus/iveco-crossway-mild-hybrid.png';
import busDefaultImg from '../assets/image-bus/default_image.png';

export function useBusDettagli(idBus) {
  const { buses } = useBus();
  const { lines } = useLines();
  const [risultato, setRisultato] = useState({ idBus: null, dati: null, loading: true, error: false });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let attivo = true;
    let timer;

    const caricaDati = async (primoCaricamento = false) => {
      try {
        const data = await fetchDettagliServizioBus(idBus);
        if (attivo) {
          setRisultato({ idBus, dati: data, loading: false, error: false });
        }
      } catch {
        if (attivo) {
          setRisultato(previous => previous.idBus === idBus && previous.dati
            ? previous
            : { idBus, dati: null, loading: false, error: primoCaricamento });
        }
      }
    };

    if (idBus) {
      caricaDati(true);
      timer = setInterval(() => caricaDati(), 30000);
    }

    return () => {
      attivo = false;
      if (timer) clearInterval(timer);
    };
  }, [idBus]);

  const dati = risultato.idBus === idBus ? risultato.dati : null;
  const loading = risultato.idBus !== idBus || risultato.loading;
  const error = risultato.idBus === idBus && risultato.error;
  if (!dati) return { loading, error, datiElaborati: null };

  const infoBus = dati.infoBus || {};
  const programmazioneProssimeOre = dati.programmazioneProssimeOre || [];
  const liveBus = buses.find(bus => bus.idBus === idBus);
  const posizione = liveBus?.posizione || infoBus.posizione || null;
  const stato = posizione?.statoServizio?.toUpperCase() || '';
  const ricevutoAlle = posizione?.received ? new Date(posizione.received).getTime() : NaN;
  const appenaAlCapolinea = stato === 'CAPOLINEA'
    && Number.isFinite(ricevutoAlle)
    && now - ricevutoAlle >= 0
    && now - ricevutoAlle < 10_000;
  const capolineaScaduto = stato === 'CAPOLINEA'
    && (!Number.isFinite(ricevutoAlle) || now - ricevutoAlle >= 20_000);
  const isStatoAttivo = stato === 'TRAGITTO' || (stato === 'CAPOLINEA' && !capolineaScaduto);
  const velocita = coordinateValue(posizione?.velocitaMezzo) ?? 0;
  const isInMovimento = (stato === 'TRAGITTO' && velocita > 0) || appenaAlCapolinea;
  const gpsDisponibile = isGpsFresh(posizione);

  const lineaAttiva = lines.find(linea =>
    String(linea.idLinea) === String(posizione?.idLineaAttiva)
  ) || lines.find(linea =>
    linea.codiceLinea && linea.codiceLinea === posizione?.codiceLineaAttiva
  );
  const turnoAttuale = (lineaAttiva ? {
    codiceLinea: lineaAttiva.codiceLinea,
    nomeLinea: lineaAttiva.nomeLinea
  } : null) || getCurrentTrip(programmazioneProssimeOre) ||
    (stato === 'TRAGITTO' && programmazioneProssimeOre.length === 1 ? programmazioneProssimeOre[0] : null);
  const lineaDaTurno = lines.find(linea =>
    linea.codiceLinea && linea.codiceLinea === turnoAttuale?.codiceLinea
  );
  const fermateDellaLinea = getOrderedStops(lineaAttiva || lineaDaTurno);

  let nomeFermataCorrente = gpsDisponibile ? 'Fermata non determinabile' : 'In attesa di segnale GPS';
  let prossimaFermataCorrente = gpsDisponibile ? 'Percorso non disponibile' : 'In attesa di segnale GPS';
  let avanzamento = null;

  if (gpsDisponibile && fermateDellaLinea.length > 1) {
    avanzamento = projectPositionOnRoute(posizione, fermateDellaLinea);

    if (avanzamento) {
      const indice = avanzamento.currentStopIndex;
      nomeFermataCorrente = fermateDellaLinea[indice]?.nome || nomeFermataCorrente;
      prossimaFermataCorrente = fermateDellaLinea[indice + 1]?.nome || 'Capolinea';
    }
  }

  const passeggeri = posizione?.passeggeriCorrenti || 0;
  const capienzaMax = infoBus.capienzaMassima || infoBus.capienza || 90;
  let livelloAffollamento = 'verde';
  if (passeggeri >= capienzaMax * 0.85) livelloAffollamento = 'rosso';
  else if (passeggeri >= capienzaMax * 0.5) livelloAffollamento = 'giallo';

  const coloreSfondoCrowd = livelloAffollamento === 'rosso' ? '#ffebee'
    : livelloAffollamento === 'giallo' ? '#fff3e0' : '#e8f5e9';
  const coloreIconaCrowd = livelloAffollamento === 'rosso' ? '#c62828'
    : livelloAffollamento === 'giallo' ? '#ef6c00' : '#2e7d32';

  const modelloDB = infoBus.modello ? infoBus.modello.toLowerCase() : '';
  let fotoBus = busDefaultImg;
  if (modelloDB.includes('cursor')) fotoBus = crosswayCursorImg;
  else if (modelloDB.includes('skyliner')) fotoBus = skylinerImg;
  else if (modelloDB.includes('interurbino')) fotoBus = interurbinoImg;
  else if (modelloDB.includes('cng') || modelloDB.includes('le')) fotoBus = crosswayCngImg;
  else if (modelloDB.includes('hybrid')) fotoBus = mildHybridImg;

  const haPedanaDisabili = !modelloDB.includes('interurbino') &&
    (infoBus.accessoDisabili !== undefined ? infoBus.accessoDisabili : true);

  return {
    loading,
    error,
    datiElaborati: {
      infoBus,
      posizione,
      gpsDisponibile,
      programmazioneProssimeOre,
      fermateDellaLinea,
      avanzamento,
      isStatoAttivo,
      isInMovimento,
      livelloAffollamento,
      fotoBus,
      capienzaMax,
      haPedanaDisabili,
      haTratta: Boolean(turnoAttuale),
      codiceLinea: turnoAttuale?.codiceLinea || '',
      turnoAttuale,
      nomeFermataCorrente,
      prossimaFermataCorrente,
      staRuotando: isInMovimento,
      coloreSfondoCrowd,
      coloreIconaCrowd
    }
  };
}
