import { useState, useEffect } from 'react';
import { fetchDettagliServizioBus } from '../services/FetchDettagliServizioBus';

// *Import images of buses
import crosswayCursorImg from '../assets/image-bus/iveco-crossway-cursor.png';
import skylinerImg from '../assets/image-bus/neoplan-skyliner.png';
import interurbinoImg from '../assets/image-bus/solaris-interurbino-12.png'; 
import crosswayCngImg from '../assets/image-bus/iveco-crossway-le-cng.png';
import mildHybridImg from '../assets/image-bus/iveco-crossway-mild-hybrid.png';
import busDefaultImg from '../assets/image-bus/default_image.png';

//TODO : Need some review
function calcolaDistanzaInMetri(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;

  const R = 6371000; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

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
  const codiceLinea = turnoAttuale?.nomeLinea ? `${turnoAttuale.nomeLinea} • ` : "";

// TODO: Need to review the logic of the nearest stop, because it is not always correct, especially when the bus is at the end of the line.
  const fermateDellaLinea = turnoAttuale?.fermate || [];
  
  let nomeFermataCorrente = "TEMPO REALE, IN RICONNESSIONE...";
  let prossimaFermataCorrente = "TEMPO REALE, IN RICONNESSIONE....";
  
  if (fermateDellaLinea.length > 0) {
    const latBus = posizione?.latitudine;
    const lonBus = posizione?.longitudine;

    let indiceFermataPiuVicina = 0;
    let distanzaMinima = Infinity;
  // ?Scan in real time the nearest stop
    fermateDellaLinea.forEach((fermata, index) => {
      let latFermata = fermata.latitudine && typeof fermata.latitudine === 'object'
        ? (fermata.latitudine.valore ?? fermata.latitudine.coordinata)
        : fermata.latitudine;

      let lonFermata = fermata.longitudine && typeof fermata.longitudine === 'object'
        ? (fermata.longitudine.valore ?? fermata.longitudine.coordinata)
        : fermata.longitudine;

      const nomeMiuscolo = (fermata.nomeFermata || fermata.nome || "").toLowerCase();
      if (!latFermata || !lonFermata) {
        if (nomeMiuscolo.includes("rebibbia")) {
          latFermata = 41.9261;
          lonFermata = 12.5714;
        } else if (nomeMiuscolo.includes("mammolo")) {
          latFermata = 41.9255;
          lonFermata = 12.5649;
        } else {
          latFermata = 41.92 + (index * 0.005);
          lonFermata = 12.56 + (index * 0.005);
        }
      }

      if (latBus && lonBus && latFermata && lonFermata) {
        const distanza = calcolaDistanzaInMetri(Number(latBus), Number(lonBus), Number(latFermata), Number(lonFermata));
        if (distanza < distanzaMinima) {
          distanzaMinima = distanza;
          indiceFermataPiuVicina = index;
        }
      }
    });

    const idx = indiceFermataPiuVicina;
    nomeFermataCorrente = fermateDellaLinea[idx].nomeFermata || fermateDellaLinea[idx].nome;
    
    if (idx + 1 < fermateDellaLinea.length) {
      prossimaFermataCorrente = fermateDellaLinea[idx + 1].nomeFermata || fermateDellaLinea[idx + 1].nome;
    } else {
      prossimaFermataCorrente = "TERMINE CORSA";
    }
  }

  return {
    loading,
    error,
    datiElaborati: {
      infoBus,
      posizione,
      programmazioneProssimeOre,
      fermateDellaLinea, 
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