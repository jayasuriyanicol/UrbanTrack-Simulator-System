import { useEffect, useState } from 'react';
import { API_BUS_URL, API_LINES_URL, BUS_MARKER_ICON_URL } from '../constants/appConstants';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import { getCurrentTrip, getOrderedStops, getStopPassageTime, isGpsFresh, latestPosition, projectPositionOnRoute } from '../utils/realtime';

export default function ItinerarioCorsa({ idLinea, idBus, idFermataSelezionata, onClose }) {
    const { buses, positionHistory } = useBus();
    const { lines, loadingLines } = useLines();
    const [now, setNow] = useState(0);
    const chiaveCaricamento = `${idBus ?? ''}:${idLinea ?? ''}`;
    const [risultato, setRisultato] = useState({
        chiave: null,
        dettagliBus: null,
        lineaRichiesta: null,
        errore: null
    });

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let attivo = true;

        const carica = async () => {
            try {
                const [dettagliBus, lineaRichiesta] = await Promise.all([
                    idBus
                        ? fetch(`${API_BUS_URL}/${idBus}/dettagli`).then(response => {
                            if (!response.ok) throw new Error(`Errore Server: ${response.status}`);
                            return response.json();
                        })
                        : Promise.resolve(null),
                    idLinea
                        ? fetch(`${API_LINES_URL}/${idLinea}`).then(response => {
                            if (!response.ok) throw new Error(`Errore Server: ${response.status}`);
                            return response.json();
                        })
                        : Promise.resolve(null)
                ]);
                if (attivo) setRisultato({
                    chiave: chiaveCaricamento,
                    dettagliBus,
                    lineaRichiesta,
                    errore: null
                });
            } catch {
                if (attivo) setRisultato({
                    chiave: chiaveCaricamento,
                    dettagliBus: null,
                    lineaRichiesta: null,
                    errore: 'Impossibile recuperare il percorso dal server.'
                });
            }
        };

        carica();
        return () => { attivo = false; };
    }, [chiaveCaricamento, idBus, idLinea]);

    const loading = risultato.chiave !== chiaveCaricamento;
    const dettagliBus = loading ? null : risultato.dettagliBus;
    const lineaRichiesta = loading ? null : risultato.lineaRichiesta;
    const error = loading ? null : risultato.errore;
    const bus = buses.find(item => item.idBus === idBus);
    const posizione = latestPosition(bus?.posizione, dettagliBus?.infoBus?.posizione);
    const turni = dettagliBus?.programmazioneProssimeOre || [];
    const lineaAttiva = lines.find(item =>
        String(item.idLinea) === String(posizione?.idLineaAttiva)
    ) || lines.find(item =>
        item.codiceLinea && item.codiceLinea === posizione?.codiceLineaAttiva
    ) || null;
    const turnoRichiesto = turni.find(turno => String(turno.idLinea) === String(idLinea)) || null;
    const turnoAttuale = turnoRichiesto || (lineaAttiva ? {
        codiceLinea: lineaAttiva.codiceLinea,
        nomeLinea: lineaAttiva.nomeLinea
    } : null) || getCurrentTrip(turni) ||
        (bus?.posizione?.statoServizio?.toUpperCase() === 'TRAGITTO' && turni.length === 1 ? turni[0] : null);
    const linea = lineaRichiesta || lineaAttiva || lines.find(item =>
        item.codiceLinea && item.codiceLinea === turnoAttuale?.codiceLinea
    ) || null;
    const fermate = getOrderedStops(linea);
    const lineaGpsCorrispondente = !idLinea
        || String(posizione?.idLineaAttiva) === String(idLinea)
        || lines.some(item => String(item.idLinea) === String(idLinea)
            && item.codiceLinea === posizione?.codiceLineaAttiva);
    const gpsDisponibile = lineaGpsCorrispondente && isGpsFresh(posizione, now);
    const avanzamento = lineaGpsCorrispondente
        ? projectPositionOnRoute(posizione, fermate)
        : null;
    const errorePercorso = error || (!loading && !loadingLines && !linea
        ? idBus && dettagliBus && !turnoAttuale
            ? 'Il mezzo non ha una corsa attiva associata al segnale GPS.'
            : idBus && turnoAttuale
                ? `Percorso della linea ${turnoAttuale.codiceLinea} non disponibile.`
                : 'Linea non trovata.'
        : null);

    if (loading || loadingLines) {
        return <div style={styles.card}><p style={styles.messaggio}>Caricamento percorso…</p></div>;
    }

    if (errorePercorso || !linea) {
        return (
            <section className="urbantrack-itinerary-card" style={styles.card}>
                <header style={styles.header}>
                    <h3 style={styles.titolo}>Dettagli corsa</h3>
                    <button onClick={onClose} style={styles.btnClose} aria-label="Chiudi">&times;</button>
                </header>
                <p style={styles.errore}>{errorePercorso || 'Percorso non disponibile.'}</p>
            </section>
        );
    }

    const indiceFermataAttuale = avanzamento?.currentStopIndex ?? -1;
    const yBus = avanzamento
        ? avanzamento.segmentIndex * 56 + avanzamento.fraction * 56 + 9
        : null;
    const direzione = (turnoAttuale?.nomeLinea || linea.nomeLinea || '').split(' - ').at(-1);

    return (
        <section className="urbantrack-itinerary-card" style={styles.card} aria-label="Percorso della corsa">
            <style>{`
              @media (max-width: 48em) {
                .urbantrack-itinerary-card {
                  top: auto !important;
                  right: 12px !important;
                  bottom: 12px !important;
                  left: 12px;
                  width: auto !important;
                  max-height: 66dvh !important;
                  transform: none !important;
                  padding: 18px !important;
                }
              }
            `}</style>
            <style>{`
                @keyframes itinerarioBusBlink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.28; }
                }

                @keyframes itinerarioBusBeacon {
                    0%, 100% {
                        box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.2), 0 1px 2px rgba(15, 23, 42, 0.28);
                    }
                    50% {
                        box-shadow: 0 0 0 9px rgba(22, 163, 74, 0.04), 0 1px 3px rgba(15, 23, 42, 0.3);
                    }
                }

                .itinerario-bus-marker {
                    animation: itinerarioBusBlink 1s ease-in-out infinite;
                }

                .itinerario-bus-marker-transit {
                    border-radius: 50%;
                    background: rgba(22, 163, 74, 0.12);
                    animation: itinerarioBusBeacon 1.2s ease-in-out infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                    .itinerario-bus-marker,
                    .itinerario-bus-marker-transit { animation: none !important; }
                }
            `}</style>
            <header style={styles.header}>
                <div>
                    <span style={styles.eyebrow}>LINEA {linea.codiceLinea || linea.idLinea}</span>
                    <h3 style={styles.titolo}>{direzione || linea.nomeLinea}</h3>
                </div>
                <button onClick={onClose} style={styles.btnClose} aria-label="Chiudi">&times;</button>
            </header>

            <div style={{
                ...styles.stato,
                color: gpsDisponibile && avanzamento ? '#15803d' : '#64748b',
                background: gpsDisponibile && avanzamento ? '#f0fdf4' : '#f1f5f9'
            }}>
                <span style={{
                    ...styles.puntoStato,
                    background: gpsDisponibile && avanzamento ? '#16a34a' : '#94a3b8'
                }} />
                {gpsDisponibile && avanzamento
                    ? `In tempo reale · ${fermate[indiceFermataAttuale]?.nome || 'in percorso'}`
                    : avanzamento
                        ? `Ultima posizione · ${fermate[indiceFermataAttuale]?.nome || 'in percorso'}`
                    : turnoAttuale && new Date(turnoAttuale.oraInizio).getTime() > now
                        ? `Programmato · partenza ${new Date(turnoAttuale.oraInizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : 'Posizione GPS non aggiornata'}
            </div>

            <div style={styles.timeline}>
                {fermate.length < 2 ? (
                    <p style={styles.messaggio}>Il percorso non contiene fermate geolocalizzate.</p>
                ) : (
                    <div style={styles.timelineInner}>
                        {yBus !== null && (
                            <div className={posizione?.statoServizio?.toUpperCase() === 'TRAGITTO' ? 'itinerario-bus-marker-transit' : 'itinerario-bus-marker'} style={{ ...styles.busMarker, top: `${yBus}px`, opacity: gpsDisponibile ? 1 : 0.55 }} aria-label={gpsDisponibile ? 'Posizione GPS del bus' : 'Ultima posizione GPS nota del bus'}>
                                <img src={BUS_MARKER_ICON_URL} width="22" height="22" alt="" />
                            </div>
                        )}
                        {fermate.map((fermata, index) => {
                            const transitata = avanzamento && index < indiceFermataAttuale;
                            const fermataSelezionata = idFermataSelezionata != null
                                && String(fermata.id) === String(idFermataSelezionata);
                            const passataAlle = transitata
                                ? getStopPassageTime(positionHistory?.[idBus] || [], fermate, index)
                                : null;

                            return (
                                <div key={fermata.id} style={styles.step}>
                                    <div style={styles.lineaTimeline}>
                                        <span style={{
                                            ...styles.pallino,
                                            background: fermataSelezionata ? '#16a34a' : index === 0 || index === fermate.length - 1 ? '#003366' : '#fff',
                                            borderColor: fermataSelezionata ? '#16a34a' : '#003366'
                                        }} />
                                        {index < fermate.length - 1 && <span style={styles.connettore} />}
                                    </div>
                                    <div style={{ ...styles.fermata, opacity: transitata ? 0.45 : 1 }}>
                                        <strong style={{ color: fermataSelezionata ? '#15803d' : '#1e293b' }}>{fermata.nome}</strong>
                                        {fermataSelezionata && <span style={styles.tagCorrente}>SEI QUI</span>}
                                        {transitata && (
                                            <span style={styles.tagTransitata}>
                                                Transitata{passataAlle
                                                    ? ` · ${new Date(passataAlle).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                                                    : ''}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            {idBus && (
                <p style={styles.nota}>
                    {bus?.matricolaBus || dettagliBus?.infoBus?.matricolaBus
                        ? `Matricola ${bus?.matricolaBus || dettagliBus?.infoBus?.matricolaBus}`
                        : `Bus ${idBus}`}
                    {' · '}
                    {gpsDisponibile && posizione?.received
                        ? `GPS aggiornato alle ${new Date(posizione.received).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                        : 'In attesa di un nuovo aggiornamento'}
                </p>
            )}
        </section>
    );
}

const styles = {
    card: { position: 'absolute', top: '50%', right: '20px', transform: 'translateY(-50%)', width: 'min(420px, calc(100vw - 32px))', maxHeight: '82vh', background: '#fff', zIndex: 1200, borderRadius: '16px', boxShadow: '0 12px 36px rgba(15, 23, 42, 0.18)', padding: '22px', fontFamily: '"Segoe UI", Roboto, sans-serif', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' },
    eyebrow: { display: 'block', fontSize: '0.69rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '4px' },
    titolo: { margin: 0, fontSize: '1.05rem', color: '#0f2744' },
    btnClose: { border: 0, background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', fontSize: '1.3rem', color: '#475569', cursor: 'pointer', flexShrink: 0 },
    stato: { display: 'inline-flex', alignItems: 'center', alignSelf: 'flex-start', gap: '7px', borderRadius: '20px', padding: '6px 10px', margin: '14px 0', fontSize: '0.75rem', fontWeight: 600 },
    puntoStato: { width: '7px', height: '7px', borderRadius: '50%' },
    timeline: { overflowY: 'auto', padding: '4px 4px 4px 0' },
    timelineInner: { position: 'relative' },
    step: { height: '56px', display: 'flex', alignItems: 'stretch' },
    lineaTimeline: { width: '22px', marginRight: '9px', display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 },
    pallino: { width: '12px', height: '12px', border: '2px solid', borderRadius: '50%', zIndex: 1, flexShrink: 0, marginTop: '3px', boxSizing: 'border-box' },
    connettore: { width: '2px', flex: 1, background: '#cbd5e1' },
    fermata: { display: 'flex', alignItems: 'flex-start', gap: '8px', paddingTop: '1px', fontSize: '0.83rem', transition: 'opacity 0.2s' },
    tagCorrente: { fontSize: '0.62rem', color: '#15803d', fontWeight: 700, background: '#dcfce7', padding: '3px 5px', borderRadius: '4px' },
    tagTransitata: { color: '#475569', background: '#f1f5f9', padding: '2px 6px', borderRadius: '6px', fontSize: '0.68rem', fontWeight: 600, whiteSpace: 'nowrap' },
    busMarker: { position: 'absolute', zIndex: 2, left: '0px', transform: 'translateY(-50%)', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 1px 2px rgba(15, 23, 42, 0.28))', transition: 'top 0.5s ease' },
    messaggio: { color: '#64748b', textAlign: 'center', fontSize: '0.85rem', padding: '15px 4px' },
    errore: { color: '#b91c1c', fontSize: '0.85rem', margin: '16px 0 4px' },
    nota: { borderTop: '1px solid #e2e8f0', paddingTop: '11px', margin: '12px 0 0', color: '#64748b', fontSize: '0.7rem' }
};
