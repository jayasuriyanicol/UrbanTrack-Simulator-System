import { useEffect, useMemo, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import { API_BUS_URL, FERMATA_TICK_MS } from '../constants/appConstants';
import { estimateArrival, getOrderedStops, getStopPassageTime, isGpsFresh, latestPosition, projectPositionOnRoute } from '../utils/realtime';

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function FermataCardDettagli({ idFermata, nomeFermata, onClose, onSelectCorsa }) {
    const { buses, positionHistory } = useBus();
    const { lines } = useLines();
    const [caricamento, setCaricamento] = useState({ chiave: null, dettagli: {}, errore: false });
    const [now, setNow] = useState(0);
    const idsBus = useMemo(() => buses.map(bus => bus?.idBus).filter(Boolean), [buses]);
    const chiaveIds = idsBus.join(',');
    const chiaveRichiesta = `${idFermata}:${chiaveIds}`;

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), FERMATA_TICK_MS);
        return () => clearInterval(timer);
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
                        orario: stima.passed
                            ? passataAlle ? new Date(passataAlle) : null
                            : stima.minutes === null ? null : new Date(now + stima.minutes * 60000)
                    };
                }
            }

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
                    posizione: proiezione ? posizione : arrivoGps?.posizione,
                    stima,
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
    }, [buses, dettagli, idFermata, lines, now, positionHistory]);

    return (
        <section style={styles.card} aria-label={`Arrivi alla fermata ${nomeFermata}`}>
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
                    const countdown = arrivo.programmato
                        ? arrivo.stima?.passed
                            ? 'Fermata transitata'
                            : arrivo.corsaConclusa
                                ? `Corsa conclusa · servizio fino alle ${formatTime(arrivo.oraFine)}`
                                : arrivo.avviato
                                    ? arrivo.stima?.atStop
                                        ? 'In fermata'
                                        : arrivo.stima
                                            ? arrivo.stima.minutes === 0 ? 'In arrivo' : `tra ${arrivo.stima.minutes} min`
                                            : 'Corsa avviata · attesa GPS'
                                    : `Partenza programmata · ${orario}`
                        : stima.passed
                        ? 'Fermata transitata'
                        : stima.atStop
                            ? 'In fermata'
                            : stima.stopped
                                ? 'Mezzo in sosta'
                                : stima.minutes === 0
                                    ? 'In arrivo'
                                    : `tra ${stima.minutes} min`;

                    return (
                        <button
                            type="button"
                            key={`${arrivo.idBus}-${arrivo.idLinea}-${arrivo.orario?.getTime() || 'live'}`}
                            onClick={() => onSelectCorsa?.({ idBus: arrivo.idBus, idLinea: arrivo.idLinea })}
                            style={{
                                ...styles.arrivo,
                                opacity: passato ? 0.55 : 1,
                                cursor: 'pointer'
                            }}
                            aria-label={`Bus ${arrivo.matricola}, linea ${arrivo.codiceLinea}, ${countdown}. Mostra percorso`}
                        >
                            <div style={styles.orario}>
                                <strong style={styles.orarioOra}>{orario}</strong>
                                <span style={styles.orarioCountdown}>{countdown}</span>
                            </div>
                            <div style={styles.dettagli}>
                                <div style={styles.badges}>
                                    <span style={styles.badgeLinea}>{arrivo.codiceLinea}</span>
                                    <span style={styles.matricola}>Mat. {arrivo.matricola}</span>
                                </div>
                                <strong style={styles.direzione}>{arrivo.direzione || 'Direzione non disponibile'}</strong>
                                <span style={styles.modello}>{arrivo.modello}</span>
                            </div>
                            <span style={styles.freccia} aria-hidden="true">›</span>
                        </button>
                    );
                })}
            </div>
            <p style={styles.nota}>Gli orari di arrivo sono stimati dal GPS; i turni senza posizione disponibile restano visibili con l’orario programmato.</p>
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
    arrivo: { display: 'flex', alignItems: 'center', width: '100%', textAlign: 'left', border: '1px solid #e2e8f0', borderRadius: '11px', padding: '12px', background: '#fff', color: 'inherit', font: 'inherit' },
    orario: { display: 'flex', flexDirection: 'column', gap: '4px', width: '78px', flexShrink: 0, color: '#0f2744' },
    orarioOra: { fontSize: '1.1rem' },
    orarioCountdown: { fontSize: '0.7rem', color: '#64748b' },
    dettagli: { display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, flex: 1 },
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
