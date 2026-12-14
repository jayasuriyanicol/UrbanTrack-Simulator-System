import { useEffect, useMemo, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import { API_BASE_URL, API_BUS_URL, FERMATA_TICK_MS } from '../constants/appConstants';
import { estimateArrival, getOrderedStops, getStopPassageTime, isGpsFresh, latestPosition, projectPositionOnRoute } from '../utils/realtime';

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function FermataCardDettagli({ idFermata, nomeFermata, onClose, onSelectCorsa }) {
    const { buses, positionHistory } = useBus();
    const { lines } = useLines();
    const [caricamento, setCaricamento] = useState({ chiave: null, dettagli: {}, errore: false });
    const [now, setNow] = useState(0);
    const [pausedBusIds, setPausedBusIds] = useState([]);
    const idsBus = useMemo(() => buses.map(bus => bus?.idBus).filter(Boolean), [buses]);
    const chiaveIds = idsBus.join(',');
    const chiaveRichiesta = `${idFermata}:${chiaveIds}`;

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), FERMATA_TICK_MS);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let attivo = true;
        const caricaPausa = async () => {
            try {
                const token = localStorage.getItem('jwt_token');
                const response = await fetch(`${API_BASE_URL}/simulatore/status`, {
                    headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                });
                if (!response.ok) return;
                const data = await response.json();
                if (attivo) setPausedBusIds(Array.isArray(data.pausedBusIds) ? data.pausedBusIds.map(Number) : []);
            } catch {
                if (attivo) setPausedBusIds([]);
            }
        };
        caricaPausa();
        const timerPausa = setInterval(caricaPausa, FERMATA_TICK_MS);
        return () => {
            attivo = false;
            clearInterval(timerPausa);
        };
    }, []);

    useEffect(() => {
        let attivo = true;
        const richieste = chiaveIds ? chiaveIds.split(',') : [];

        if (richieste.length === 0) return () => { attivo = false; };

        const caricaDettagli = () => {
            Promise.allSettled(richieste.map(async idBus => {
                const response = await fetch(`${API_BUS_URL}/${idBus}/dettagli`);
                if (!response.ok) throw new Error(`Dettagli bus ${idBus}: ${response.status}`);
                return [idBus, await response.json()];
            })).then(results => {
                if (!attivo) return;
                const disponibili = results
                    .filter(result => result.status === 'fulfilled')
                    .map(result => result.value);
                setCaricamento({
                    chiave: chiaveRichiesta,
                    dettagli: Object.fromEntries(disponibili),
                    errore: disponibili.length === 0
                });
            });
        };
        caricaDettagli();
        const timerDettagli = setInterval(caricaDettagli, 5000);

        return () => {
            attivo = false;
            clearInterval(timerDettagli);
        };
    }, [chiaveIds, chiaveRichiesta]);

    const loading = chiaveIds !== '' && caricamento.chiave !== chiaveRichiesta;
    const errore = !loading && chiaveIds !== '' && caricamento.errore;
    const dettagli = useMemo(
        () => caricamento.chiave === chiaveRichiesta ? caricamento.dettagli : {},
        [caricamento.chiave, caricamento.dettagli, chiaveRichiesta]
    );

    const arrivi = useMemo(() => {
        return buses.flatMap(bus => {
            if (!bus?.idBus) return [];
            const dettaglio = dettagli[bus.idBus];
            if (!dettaglio) return [];

            const posizione = latestPosition(bus.posizione, dettaglio.infoBus?.posizione);
            const stato = posizione?.statoServizio?.toUpperCase();
            const lineaAttiva = lines.find(linea =>
                String(linea.idLinea) === String(posizione?.idLineaAttiva)
            ) || lines.find(linea =>
                linea.codiceLinea && linea.codiceLinea === posizione?.codiceLineaAttiva
            );
            const matricola = bus.matricolaBus || dettaglio.infoBus?.matricolaBus || `#${bus.idBus}`;
            const modello = bus.modello || dettaglio.infoBus?.modello || 'Modello non disponibile';
            const gpsInTempoReale = stato === 'TRAGITTO' && isGpsFresh(posizione, now);

            let arrivoGps = null;
            if (gpsInTempoReale && lineaAttiva) {
                const fermate = getOrderedStops(lineaAttiva);
                const indiceFermata = fermate.findIndex(fermata => String(fermata.id) === String(idFermata));
                const proiezione = projectPositionOnRoute(posizione, fermate);
                const stima = indiceFermata >= 0 && proiezione
                    ? estimateArrival(posizione, fermate, indiceFermata, proiezione)
                    : null;
                if (stima) {
                    const passataAlle = stima.passed
                        ? getStopPassageTime(positionHistory?.[bus.idBus] || [], fermate, indiceFermata)
                        : null;
                    arrivoGps = {
                        idBus: bus.idBus,
                        matricola,
                        modello,
                        codiceLinea: lineaAttiva.codiceLinea,
                        idLinea: lineaAttiva.idLinea,
                        direzione: (lineaAttiva.nomeLinea || '').split(' - ').at(-1),
                        posizione,
                        stima,
                        fermateRimanenti: Math.max(0, indiceFermata - proiezione.currentStopIndex),
                        orario: stima.passed
                            ? passataAlle ? new Date(passataAlle) : null
                            : stima.minutes === null ? null : new Date(now + stima.minutes * 60000)
                    };
                }
            }

            const corsaSospesaBus = pausedBusIds.includes(Number(bus.idBus));
            if (arrivoGps) arrivoGps.corsaSospesa = corsaSospesaBus;

            const turniVisibili = (dettaglio.programmazioneProssimeOre || []).flatMap(turno => {

                const orarioInizio = new Date(turno.oraInizio);
                const orarioFine = new Date(turno.oraFine);
                if (!Number.isFinite(orarioInizio.getTime()) || !Number.isFinite(orarioFine.getTime())
                    || orarioFine.getTime() <= now) return [];

                const linea = lines.find(item => String(item.idLinea) === String(turno.idLinea))
                    || lines.find(item => item.codiceLinea === turno.codiceLinea);
                if (!linea) return [];
                const fermate = getOrderedStops(linea);
                const indiceFermata = fermate.findIndex(fermata => String(fermata.id) === String(idFermata));
                if (indiceFermata < 0) return [];

                const turnoInCorso = Boolean(turno.avviato) || orarioInizio.getTime() <= now;
                const posizioneSullaLinea = String(lineaAttiva?.idLinea) === String(turno.idLinea)
                    && isGpsFresh(posizione, now);
                const proiezione = turnoInCorso && posizioneSullaLinea
                    ? projectPositionOnRoute(posizione, fermate)
                    : null;
                const stima = proiezione
                    ? estimateArrival(posizione, fermate, indiceFermata, proiezione)
                    : null;
                const corsaConclusa = Boolean(turno.avviato)
                    && ['CAPOLINEA', 'FUORI_SERVIZIO'].includes(stato)
                    && isGpsFresh(posizione, now);
                const passataAlle = stima?.passed
                    ? getStopPassageTime(positionHistory?.[bus.idBus] || [], fermate, indiceFermata)
                    : null;

                return [{
                    idBus: bus.idBus,
                    matricola,
                    modello,
                    codiceLinea: turno.codiceLinea,
                    idLinea: turno.idLinea,
                    idTurno: turno.idTurno,
                    oraFine: orarioFine,
                    direzione: (turno.nomeLinea || linea.nomeLinea || '').split(' - ').at(-1),
                    programmato: true,
                    avviato: turnoInCorso,
                    corsaConclusa,
                    corsaSospesa: corsaSospesaBus,
                    posizione: String(lineaAttiva?.idLinea) === String(turno.idLinea)
                        ? posizione
                        : arrivoGps?.posizione,
                    stima,
                    fermateRimanenti: proiezione
                        ? Math.max(0, indiceFermata - proiezione.currentStopIndex)
                        : turnoInCorso ? null : indiceFermata,
                    orario: stima?.passed
                        ? passataAlle ? new Date(passataAlle) : null
                        : stima?.minutes === null || stima?.minutes === undefined
                            ? turnoInCorso ? null : orarioInizio
                            : new Date(now + stima.minutes * 60000)
                }];
            });

            const corsaLiveGiaInclusa = turniVisibili.some(turno =>
                String(turno.idLinea) === String(arrivoGps?.idLinea) && turno.avviato
            );
            if (arrivoGps && !corsaLiveGiaInclusa) turniVisibili.push(arrivoGps);
            if (turniVisibili.length > 0) return turniVisibili;
            return arrivoGps ? [arrivoGps] : [];
        }).sort((a, b) => {
            if (a.programmato !== b.programmato) return a.programmato ? 1 : -1;
            if (a.stima?.passed !== b.stima?.passed) return a.stima?.passed ? 1 : -1;
            if (!a.stima || !b.stima) return (a.orario?.getTime() || 0) - (b.orario?.getTime() || 0);
            if (a.stima.minutes === null) return b.stima.minutes === null ? 0 : 1;
            if (b.stima.minutes === null) return -1;
            return a.stima.minutes - b.stima.minutes;
        });
    }, [buses, dettagli, idFermata, lines, now, pausedBusIds, positionHistory]);

    return (
        <section className="urbantrack-stop-card" style={styles.card} aria-label={`Arrivi alla fermata ${nomeFermata}`}>
            <style>{`
              @media (max-width: 48em) {
                .urbantrack-stop-card {
                  top: auto !important;
                  right: 12px !important;
                  bottom: 12px !important;
                  left: 12px;
                  width: auto !important;
                  max-height: min(62dvh, 560px) !important;
                  padding: 18px !important;
                  border-radius: 18px !important;
                }
              }
            `}</style>
            <header style={styles.header}>
                <div>
                    <span style={styles.eyebrow}>FERMATA</span>
                    <h2 style={styles.titolo}>{nomeFermata}</h2>
                </div>
                <button onClick={onClose} style={styles.btnClose} aria-label="Chiudi">&times;</button>
            </header>
            <div style={styles.liveLabel}>
                <span style={styles.liveDot} />
                Tempo reale GPS e corse programmate
            </div>
            <style>{`
                @keyframes fermataWifiSmall {
                    0%, 84% { opacity: 1; }
                    94%, 100% { opacity: 0; }
                }
                @keyframes fermataWifiMedium {
                    0%, 20% { opacity: 0; }
                    30%, 84% { opacity: 1; }
                    94%, 100% { opacity: 0; }
                }
                @keyframes fermataWifiLarge {
                    0%, 45% { opacity: 0; }
                    55%, 84% { opacity: 1; }
                    94%, 100% { opacity: 0; }
                }
                .fermata-wifi-small {
                    animation: fermataWifiSmall 2.4s linear infinite;
                }
                .fermata-wifi-medium {
                    animation: fermataWifiMedium 2.4s linear infinite;
                }
                .fermata-wifi-large {
                    animation: fermataWifiLarge 2.4s linear infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .fermata-wifi-small,
                    .fermata-wifi-medium,
                    .fermata-wifi-large { animation: none; opacity: 1; }
                }
            `}</style>

            <div style={styles.listaContainer}>
                {loading ? (
                    <p style={styles.messaggio}>Ricerca dei mezzi in servizio…</p>
                ) : errore ? (
                    <p style={styles.messaggioErrore}>Non è stato possibile recuperare i dati dei mezzi.</p>
                ) : arrivi.length === 0 ? (
                    <p style={styles.messaggio}>Nessun autobus in tempo reale o turno programmato per questa fermata.</p>
                ) : arrivi.map(arrivo => {
                    const { stima } = arrivo;
                    const orario = arrivo.orario ? formatTime(arrivo.orario) : '—';
                    const passato = Boolean(stima?.passed);
                    const statoBus = arrivo.posizione?.statoServizio?.toUpperCase();
                    const corsaSospesa = Boolean(arrivo.corsaSospesa);

                    const gpsArrivoAggiornato = isGpsFresh(arrivo.posizione, now);
                    let indicatore = { testo: 'In riconnessione', colore: '#a16207', sfondo: '#fef9c3' };
                    if (corsaSospesa) {
                        indicatore = { testo: 'Corsa sospesa', colore: '#b91c1c', sfondo: '#fee2e2' };
                    } else if (passato) {

                        indicatore = { testo: 'Transitata', colore: '#64748b', sfondo: '#f1f5f9' };
                    } else if (statoBus === 'CAPOLINEA' || arrivo.corsaConclusa) {
                        indicatore = { testo: 'A capolinea', colore: '#b91c1c', sfondo: '#fee2e2' };
                    } else if (statoBus === 'FUORI_SERVIZIO') {
                        indicatore = { testo: 'Fuori servizio', colore: '#b91c1c', sfondo: '#fee2e2' };
                    } else if (arrivo.programmato && !arrivo.avviato) {
                        indicatore = { testo: `Partenza ${orario}`, colore: '#475569', sfondo: '#f1f5f9' };
                    } else if (stima?.atStop) {
                        indicatore = { testo: 'Ora', colore: '#15803d', sfondo: '#dcfce7' };
                    } else if (stima?.minutes !== null && stima?.minutes !== undefined) {
                        indicatore = {
                            testo: `${stima.minutes} min`,
                            colore: '#15803d',
                            sfondo: '#dcfce7'
                        };
                    } else if (stima?.stopped && gpsArrivoAggiornato) {
                        indicatore = { testo: 'In sosta', colore: '#a16207', sfondo: '#fef9c3' };
                    } else if (!gpsArrivoAggiornato && arrivo.avviato) {
                        indicatore = { testo: 'In riconnessione', colore: '#a16207', sfondo: '#fef9c3' };
                    }
                    const countdown = indicatore.testo;
                    const fermateRimanenti = arrivo.fermateRimanenti;
                    const testoFermate = fermateRimanenti === null || fermateRimanenti === undefined
                        ? 'Fermate —'
                        : fermateRimanenti === 0
                            ? 'In fermata'
                            : `${fermateRimanenti} ${fermateRimanenti === 1 ? 'fermata' : 'fermate'}`;
                    const ultimoAggiornamento = arrivo.posizione?.received
                        ? new Date(arrivo.posizione.received)
                        : null;
                    const ultimoAggiornamentoValido = ultimoAggiornamento
                        && Number.isFinite(ultimoAggiornamento.getTime());

                    return (
                        <button
                            type="button"
                            key={`${arrivo.idBus}-${arrivo.idLinea}-${arrivo.idTurno || 'live'}`}
                            onClick={() => onSelectCorsa?.({ idBus: arrivo.idBus, idLinea: arrivo.idLinea })}
                            style={{
                                ...styles.arrivo,
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                borderColor: corsaSospesa ? '#dc2626' : '#e2e8f0',
                                backgroundColor: corsaSospesa ? '#fff8f8' : '#fff',
                                opacity: corsaSospesa ? 0.82 : (passato ? 0.55 : 1)
                            }}

                            aria-label={`Bus ${arrivo.matricola}, linea ${arrivo.codiceLinea}, ${countdown}. Mostra percorso`}
                        >
                            {corsaSospesa && <span style={styles.lineaSospensione} aria-hidden="true" />}
                            <div style={styles.orario}>

                                <strong style={styles.orarioOra}>{orario}</strong>
                                <span style={styles.orarioCountdown}>{testoFermate}</span>
                                {ultimoAggiornamentoValido && (
                                    <span
                                        style={{
                                            ...styles.aggiornamentoGps,
                                            color: gpsArrivoAggiornato ? '#15803d' : '#94a3b8'
                                        }}
                                        title={`Ultimo aggiornamento GPS: ${ultimoAggiornamento.toLocaleTimeString()}`}
                                        aria-label={`Ultimo aggiornamento GPS alle ${ultimoAggiornamento.toLocaleTimeString()}`}
                                    >
                                        <svg viewBox="0 0 32 25" width="17" height="14" aria-hidden="true">
                                            <path d="M7 1.8a5.2 5.2 0 0 0-5.2 5.3c0 3.8 5.2 9.2 5.2 9.2s5.2-5.4 5.2-9.2A5.2 5.2 0 0 0 7 1.8Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                                            <circle cx="7" cy="7" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="m12 16 7 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 2" />
                                            <path d="M25 8.5a5.2 5.2 0 0 0-5.2 5.3c0 3.8 5.2 9.2 5.2 9.2s5.2-5.4 5.2-9.2A5.2 5.2 0 0 0 25 8.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                                            <circle cx="25" cy="13.7" r="1.7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                        </svg>
                                        <span>{formatTime(ultimoAggiornamento)}</span>
                                    </span>
                                )}
                            </div>
                            <div style={styles.dettagli}>
                                <div style={styles.badges}>
                                    <span style={styles.badgeLinea}>{arrivo.codiceLinea}</span>
                                    <span style={styles.matricola}>Mat. {arrivo.matricola}</span>
                                </div>
                                <strong style={styles.direzione}>{arrivo.direzione || 'Direzione non disponibile'}</strong>
                                <span style={styles.modello}>{arrivo.modello}</span>
                            </div>
                            <div style={styles.statoArrivo} aria-label={`Stato arrivo: ${countdown}`}>
                                {passato ? (
                                    <svg style={styles.iconaFermata} viewBox="0 0 48 36" role="img" aria-label="Bus alla fermata">
                                        <path d="M5 8h9v16H5zM8 24v9m3-9v9m-6 0h12" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                        <circle cx="23" cy="12" r="3" fill="#475569" />
                                        <path d="M21 17v9m0-6-4 4m4-4 4 2m-4 4-3 6m3-6 4 6" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M30 33V10a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v23m-17 0h17M33 12h11v9H33z" fill="#fff" stroke="#475569" strokeWidth="2.2" strokeLinejoin="round" />
                                        <circle cx="35" cy="28" r="1.5" fill="#475569" />
                                        <circle cx="42" cy="28" r="1.5" fill="#475569" />
                                    </svg>
                                ) : (
                                    <svg style={styles.iconaWifi} viewBox="0 0 32 24" role="img" aria-hidden="true">
                                        <path className="fermata-wifi-large" d="M3 7.5a19 19 0 0 1 26 0" fill="none" stroke={indicatore.colore} strokeWidth="3" strokeLinecap="round" />
                                        <path className="fermata-wifi-medium" d="M8 13a11.5 11.5 0 0 1 16 0" fill="none" stroke={indicatore.colore} strokeWidth="3" strokeLinecap="round" />
                                        <path className="fermata-wifi-small" d="M13 18a4.5 4.5 0 0 1 6 0" fill="none" stroke={indicatore.colore} strokeWidth="3" strokeLinecap="round" />
                                    </svg>
                                )}
                                <strong style={{ ...styles.testoStatoArrivo, color: indicatore.colore }}>
                                    {countdown}
                                </strong>
                            </div>
                            <span style={styles.freccia} aria-hidden="true">›</span>
                        </button>
                    );
                })}
            </div>
            <p style={styles.nota}>L’orario e le fermate rimanenti sono aggiornati in base alla posizione GPS; i turni senza posizione disponibile mantengono l’orario programmato.</p>
        </section>
    );
}

const styles = {
    card: {
        position: 'absolute',
        top: '80px',
        right: '20px',
        width: 'min(430px, calc(100vw - 32px))',
        maxHeight: '80vh',
        backgroundColor: '#fff',
        zIndex: 1200,
        borderRadius: '16px',
        boxShadow: '0 12px 36px rgba(15, 23, 42, 0.18)',
        padding: '22px',
        fontFamily: '"Segoe UI", Tahoma, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box'
    },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
    eyebrow: { fontSize: '0.68rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.1em' },
    titolo: { margin: '3px 0 0', fontSize: '1.25rem', color: '#0f2744' },
    btnClose: { border: 0, background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', fontSize: '1.3rem', color: '#475569', cursor: 'pointer' },
    liveLabel: { display: 'flex', alignItems: 'center', gap: '7px', margin: '14px 0', color: '#16803c', fontSize: '0.78rem', fontWeight: 600 },
    liveDot: { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#16a34a' },
    listaContainer: { overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '9px' },
    lineaSospensione: { position: 'absolute', left: '-18%', top: '50%', width: '136%', height: '3px', backgroundColor: '#dc2626', transform: 'rotate(-8deg)', zIndex: 2, pointerEvents: 'none', boxShadow: '0 0 0 1px rgba(185,28,28,.12)' },
    arrivo: { display:
 'flex', alignItems: 'center', width: '100%', textAlign: 'left', border: '1px solid #e2e8f0', borderRadius: '11px', padding: '12px', background: '#fff', color: 'inherit', font: 'inherit', transition: 'border-color 0.2s ease, box-shadow 0.2s ease', gap: '8px' },
    orario: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px', width: '86px', flexShrink: 0, color: '#0f2744' },
    orarioOra: { fontSize: '1.1rem' },
    orarioCountdown: { fontSize: '0.7rem', color: '#64748b' },
    aggiornamentoGps: { display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.62rem', lineHeight: 1, whiteSpace: 'nowrap' },
    dettagli: { display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, flex: 1 },
    statoArrivo: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', minWidth: '60px', maxWidth: '82px', flexShrink: 0 },
    iconaWifi: { width: '30px', height: '24px', overflow: 'visible' },
    iconaFermata: { width: '42px', height: '32px', overflow: 'visible' },
    testoStatoArrivo: { fontSize: '0.68rem', textAlign: 'center', lineHeight: 1.15, whiteSpace: 'normal' },
    badges: { display: 'flex', alignItems: 'center', gap: '7px' },
    badgeLinea: { background: '#003366', color: '#fff', padding: '3px 7px', borderRadius: '5px', fontSize: '0.72rem', fontWeight: 700 },
    matricola: { fontSize: '0.73rem', color: '#475569', fontWeight: 600 },
    direzione: { color: '#1e293b', fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    modello: { color: '#64748b', fontSize: '0.75rem' },
    freccia: { fontSize: '1.5rem', color: '#64748b', marginLeft: '8px' },
    messaggio: { color: '#64748b', textAlign: 'center', fontSize: '0.86rem', padding: '16px 8px' },
    messaggioErrore: { color: '#b91c1c', textAlign: 'center', fontSize: '0.86rem', padding: '16px 8px' },
    nota: { borderTop: '1px solid #e2e8f0', paddingTop: '11px', margin: '13px 0 0', color: '#64748b', fontSize: '0.69rem', lineHeight: 1.4 }
};