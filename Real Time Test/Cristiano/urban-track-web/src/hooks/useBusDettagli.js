import { useState, useEffect } from 'react';
import { fetchDettagliServizioBus } from '../services/FetchDettagliServizioBus';

// *Import images of buses
import crosswayCursorImg from '../assets/image-bus/Iveco Crossway Cursor.png';
import skylinerImg from '../assets/image-bus/NeoPlan Skyliner.png';
import interurbinoImg from '../assets/image-bus/Solaris InterUrbino 12.png'; 
import crosswayCngImg from '../assets/image-bus/Iveco Crossway LE.png';
import mildHybridImg from '../assets/image-bus/Iveco Crossway Mild Hybrid.png';
import busDefaultImg from '../assets/image-bus/Iveco Crossway LE.png';

export function useBusDettagli(idBus) {
  const [dati, setDati] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let timer;
    const caricaDati = async (isFirstLoad = false) => {
      if (isFirstLoad) setLoading(true);
      try {
        const data = await fetchDettagliServizioBus(idBus);
        setDati(data);
        setError(false);
      } catch (err) {
        if (isFirstLoad || !dati) setError(true);
      } finally {
        if (isFirstLoad) setLoading(false);
      }
    };

    if (idBus) {
      caricaDati(true);
      timer = setInterval(() => caricaDati(false), 2000);
    }
    return () => { if (timer) clearInterval(timer); };
  }, [idBus]);

  // ? Management of Bus Card, with all logic information
  if (!dati) return { loading, error, datiElaborati: null };

  const infoBus = dati.infoBus || {};
  const programmazioneProssimeOre = dati.programmazioneProssimeOre || [];
  const posizione = infoBus.posizione || null;

 const statoServizioNormalizzato = posizione?.statoServizio?.toLowerCase() || "";
  const isStatoAttivo = statoServizioNormalizzato === 'tragitto' || statoServizioNormalizzato === 'capolinea';
  
  // *Need it to process the icon 'STATUS FOLLA'
  const isInMovimento = true;

  const staRuotando = isStatoAttivo && (posizione?.velocitaMezzo > 0);

  // TODO: Need to process the logic o STATUS FOLLA
  const passeggeri = posizione?.passeggeriCorrenti || 0; 
  const capienzaMax = infoBus.capienzaMassima || infoBus.capienza || 90;
  
  let livelloAffollamento = "rosso"; 
  if (passeggeri >= capienzaMax * 0.85) {
    livelloAffollamento = "rosso"; 
  } else if (passeggeri >= capienzaMax * 0.50) {
    livelloAffollamento = "giallo"; 
  }

  // ? Colors of the icon 'STATUS FOLLA'
  let coloreSfondoCrowd = '#e8f5e9'; 
  let coloreIconaCrowd = '#2e7d32';  

  if (livelloAffollamento === 'rosso') {
    coloreSfondoCrowd = '#ffebee';   
    coloreIconaCrowd = '#c62828';    
  } else if (livelloAffollamento === 'giallo') {
    coloreSfondoCrowd = '#fff3e0';   
    coloreIconaCrowd = '#ef6c00';    
  }

  // ? Managing the BUS image cohesion to the model passed by DB.
  const modelloDB = infoBus.modello ? infoBus.modello.toLowerCase() : "";
  let fotoBus = busDefaultImg;
  let isInterurbino = false;

  if (modelloDB.includes("cursor")) fotoBus = crosswayCursorImg;
  else if (modelloDB.includes("skyliner")) fotoBus = skylinerImg;
  else if (modelloDB.includes("interurbino")) { 
    fotoBus = interurbinoImg; 
    isInterurbino = true; 
  }
  else if (modelloDB.includes("cng") || modelloDB.includes("le")) fotoBus = crosswayCngImg;
  else if (modelloDB.includes("hybrid")) fotoBus = mildHybridImg;

  // * Handicap logic, avoid only in bus 'Solaris InterUrbino 12'
  const haPedanaDisabili = isInterurbino ? false : (infoBus.accessoDisabili !== undefined ? infoBus.accessoDisabili : true); 

  const turnoAttuale = programmazioneProssimeOre[0];
  const haTratta = turnoAttuale && turnoAttuale.nomeLinea;
  const codiceLinea = turnoAttuale?.codiceLinea ? `${turnoAttuale.codiceLinea} • ` : "";

  const idFermataAttuale = posizione?.id_fermata || posizione?.idFermata;
  const fermateDellaLinea = turnoAttuale?.fermate || turnoAttuale?.linea?.fermate || turnoAttuale?.percorso?.fermate || [];

  let nomeFermataCorrente = posizione?.nomeFermata || posizione?.nome_fermata;
  if (!nomeFermataCorrente && idFermataAttuale && fermateDellaLinea.length > 0) {
    const fermataTrovata = fermateDellaLinea.find(f => Number(f.id) === Number(idFermataAttuale) || Number(f.idFermata) === Number(idFermataAttuale));
    if (fermataTrovata) nomeFermataCorrente = fermataTrovata.nome || fermataTrovata.nomeFermata;
  }
  if (!nomeFermataCorrente) {
    nomeFermataCorrente = idFermataAttuale ? `Fermata (ID: ${idFermataAttuale})` : "In movimento...";
  }

  let geologicalStopTest = posizione?.prossimaFermata || posizione?.prossima_fermata;
  let prossimaFermataCorrente = geologicalStopTest;
  if (!prossimaFermataCorrente && idFermataAttuale && fermateDellaLinea.length > 0) {
    const indiceAttuale = fermateDellaLinea.findIndex(f => Number(f.id) === Number(idFermataAttuale) || Number(f.idFermata) === Number(idFermataAttuale));
    if (indiceAttuale !== -1 && indiceAttuale + 1 < fermateDellaLinea.length) {
      const prossimaFermataOggetto = fermateDellaLinea[indiceAttuale + 1];
      prossimaFermataCorrente = prossimaFermataOggetto.nome || prossimaFermataOggetto.nomeFermata;
    } else if (indiceAttuale !== -1 && indiceAttuale + 1 === fermateDellaLinea.length) {
      prossimaFermataCorrente = "In arrivo al Capolinea 🏁";
    }
  }
  if (!prossimaFermataCorrente) {
    prossimaFermataCorrente = idFermataAttuale ? `Fermata (ID: ${Number(idFermataAttuale) + 1})` : "Calcolo percorso...";
  }

  return {
    loading,
    error,
    datiElaborati: {
      infoBus,
      posizione,
      programmazioneProssimeOre,
      isStatoAttivo,
      isInMovimento,
      livelloAffollamento,
      fotoBus,
      capienzaMax,
      haPedanaDisabili,
      haTratta,
      codiceLinea,
      turnoAttuale,
      nomeFermataCorrente,
      prossimaFermataCorrente,
      staRuotando,
      coloreSfondoCrowd,
      coloreIconaCrowd
    }
  };
}