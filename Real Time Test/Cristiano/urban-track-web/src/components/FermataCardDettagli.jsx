import { useEffect, useMemo, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import { API_BUS_URL, FERMATA_TICK_MS } from '../constants/appConstants';
import { estimateArrival, getCurrentTrip, getOrderedStops, isGpsFresh, latestPosition, projectPositionOnRoute } from '../utils/realtime';

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function FermataCardDettagli({ idFermata, nomeFermata, onClose, onSelectCorsa }) {
    const { buses } = useBus();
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

        return () => { attivo = false; };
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
            if (stato !== 'TRAGITTO' || !isGpsFresh(posizione, now)) return [];

            const lineaAttiva = lines.find(linea =>
                String(linea.idLinea) === String(posizione?.idLineaAttiva)
            ) || lines.find(linea =>
                linea.codiceLinea && linea.codiceLinea === posizione?.codiceLineaAttiva
            );
            const turno = (lineaAttiva ? {
                codiceLinea: lineaAttiva.codiceLinea,
                nomeLinea: lineaAttiva.nomeLinea
            } : null) || getCurrentTrip(dettaglio.programmazioneProssimeOre) ||
                (dettaglio.programmazioneProssimeOre?.length === 1
                    ? dettaglio.programmazioneProssimeOre[0]
                    : null);
            if (!turno?.codiceLinea) return [];

            const linea = lineaAttiva || lines.find(item => item.codiceLinea === turno.codiceLinea);
            if (!linea) return [];

            const fermate = getOrderedStops(linea);
            const indiceFermata = fermate.findIndex(fermata => String(fermata.id) === String(idFermata));
            if (indiceFermata < 0 || fermate.length < 2) return [];

            const proiezione = projectPositionOnRoute(posizione, fermate);
            if (!proiezione) return [];

            const stima = estimateArrival(posizione, fermate, indiceFermata, proiezione);
            if (!stima) return [];

            const minuti = stima.minutes;
            return [{
                idBus: bus.idBus,
                matricola: bus.matricolaBus || dettaglio.infoBus?.matricolaBus || `#${bus.idBus}`,
                modello: bus.modello || dettaglio.infoBus?.modello || 'Modello non disponibile',
                codiceLinea: turno.codiceLinea,
                direzione: (turno.nomeLinea || linea.nomeLinea || '').split(' - ').at(-1),
                posizione,
                stima,
                orario: minuti === null ? null : new Date(now + minuti * 60000)
            }];
        }).sort((a, b) => {
            if (a.stima.passed !== b.stima.passed) return a.stima.passed ? 1 : -1;
            if (a.stima.minutes === null) return b.stima.minutes === null ? 0 : 1;
            if (b.stima.minutes === null) return -1;
            return a.stima.minutes - b.stima.minutes;
        });
    }, [buses, dettagli, idFermata, lines, now]);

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
                Stime aggiornate dalla posizione GPS
            </div>

            <div style={styles.listaContainer}>
                {loading ? (
                    <p style={styles.messaggio}>Ricerca dei mezzi in servizio…</p>
                ) : errore ? (
                    <p style={styles.messaggioErrore}>Non è stato possibile recuperare i dati dei mezzi.</p>
                ) : arrivi.length === 0 ? (
                    <p style={styles.messaggio}>Nessun autobus in tempo reale diretto a questa fermata.</p>
                ) : arrivi.map(arrivo => {
                    const { stima } = arrivo;
                    const orario = arrivo.orario ? formatTime(arrivo.orario) : '—';
                    const countdown = stima.passed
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
                            key={arrivo.idBus}
                            onClick={() => onSelectCorsa?.({ idBus: arrivo.idBus })}
                            style={{
                                ...styles.arrivo,
                                opacity: stima.passed ? 0.45 : 1,
                                cursor: stima.passed ? 'default' : 'pointer'
                            }}
                            disabled={stima.passed}
                            aria-label={`Bus ${arrivo.matricola}, linea ${arrivo.codiceLinea}, ${countdown}. Mostra posizione`}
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
                            {!stima.passed && <span style={styles.freccia} aria-hidden="true">›</span>}
                        </button>
                    );
                })}
            </div>
            <p style={styles.nota}>Stima calcolata dalla distanza sul percorso e dalla velocità GPS corrente.</p>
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
