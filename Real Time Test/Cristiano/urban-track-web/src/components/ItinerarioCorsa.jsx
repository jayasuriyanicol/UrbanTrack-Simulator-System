import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { SIMULAZIONE_TRATTA_MS, SIMULAZIONE_PAUSA_CAPOLINEA_MS } from '../constants/appConstants';

export default function ItinerarioCorsa({ idLinea, onClose }) {
    const [linea, setLinea] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ? State of the simulation: current stop index, progress along the current segment, and transit times

    const [indiceAttuale, setIndiceAttuale] = useState(0);    // *indice last stop reached (0-based) along the route
    const [progresso, setProgresso] = useState(0);            // *advancement along the current segment (0.0 to 1.0)
    const [orariTransito, setOrariTransito] = useState({});   // *{indiceFermata: DateTransito}
    const [centriY, setCentriY] = useState([]);               // *position Y of the dots in the timeline, used to position the bus icon correctly

    const dotRefs = useRef([]);
    const innerRef = useRef(null);

    useEffect(() => {
        if (!idLinea) return;

        const fetchItinerarioLinea = async () => {
            setLoading(true);
            setError(null);

            try {
                // ? Fetch itinerary details for the selected line from the backend API
                const res = await fetch(`http://localhost:8080/api/linee/${idLinea}`);
                if (!res.ok) {
                    throw new Error(`Errore Server: ${res.status}`);
                }
                const data = await res.json();
            
                setLinea(data);

                // ? Reset of the simulation state when a new line is selected
                setIndiceAttuale(0);
                setProgresso(0);
                setOrariTransito({});
            } catch (err) {
            
                setError("ATTENZIONE ! Impossibile recuperare i dettagli dell'itinerario dal DB !");
            } finally {
                setLoading(false);
            }
        };

        fetchItinerarioLinea();
    }, [idLinea]);

    // * Process the itinerary data to extract the list of stops (fermate)
    const listaPercorso = linea?.percorso || linea?.percorsoLinea || linea?.fermate || [];

    const fermateMappate = listaPercorso.map((item, index) => {
        const f = item.fermata || item;
        return {
            id: f.idFermata || item.idPercorso || index,
            nome: f.nomeFermata || f.nome || `Fermata ${index + 1}`,
            progressivo: item.ordineFermata || item.progressivo || index + 1
        };
    });

    const ultimoIndice = fermateMappate.length - 1;
    const corsaCompletata = ultimoIndice >= 0 && indiceAttuale >= ultimoIndice;

    // ? Loop the animation of the bus along the route, simulating real-time movement between stops
    useEffect(() => {
        if (fermateMappate.length < 2) return;

        if (corsaCompletata) {
            // TODO: After reaching the last stop, wait for a pause before restarting the simulation from the beginning
            const timeoutId = setTimeout(() => {
                setIndiceAttuale(0);
                setProgresso(0);
                setOrariTransito({});
            }, SIMULAZIONE_PAUSA_CAPOLINEA_MS);
            return () => clearTimeout(timeoutId);
        }

        let rafId;
        let startTs = null;

        const tick = (ts) => {
            if (startTs === null) startTs = ts;
            const elapsed = ts - startTs;
            const frac = Math.min(1, elapsed / SIMULAZIONE_TRATTA_MS);
            setProgresso(frac);

            if (frac < 1) {
                rafId = requestAnimationFrame(tick);
            } else {
                // ? La fermata da cui il bus sta appena partendo viene segnata come "transitata"
                const fermataAppenaTransitata = indiceAttuale;
                setOrariTransito(prev => ({ ...prev, [fermataAppenaTransitata]: new Date() }));
                setIndiceAttuale(fermataAppenaTransitata + 1);
            }
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [indiceAttuale, fermateMappate.length, corsaCompletata]);

    // ? Measure the Y positions of the dots in the timeline to correctly position the bus icon
    useLayoutEffect(() => {
        const misura = () => {
            const centri = dotRefs.current.map(el => el ? el.offsetTop + el.offsetHeight / 2 : 0);
            setCentriY(centri);
        };
        misura();
        window.addEventListener('resize', misura);
        return () => window.removeEventListener('resize', misura);
    }, [linea, fermateMappate.length]);

    if (loading) {
        return (
            <div style={styles.card}>
                <p style={styles.loadingText}>Caricamento itinerario IN CORSO...</p>
            </div>
        );
    }

    if (error || !linea) {
        return (
            <div style={styles.card}>
                <div style={styles.header}>
                    <h3 style={styles.titolo}>Dettagli Itinerario</h3>
                    <button onClick={onClose} style={styles.btnClose}>&times;</button>
                </div>
                <p style={styles.errorText}>{error || "Linea NON TROVATA."}</p>
            </div>
        );
    }

    // ? Position of the bus icon along the timeline, based on the current stop index and progress along the segment
    const haIconaBus = !corsaCompletata && centriY.length > indiceAttuale + 1;
    const yIconaBus = haIconaBus
        ? centriY[indiceAttuale] + (centriY[indiceAttuale + 1] - centriY[indiceAttuale]) * progresso
        : null;

    return (
        <div style={styles.card}>
            <style>{`
                @keyframes utrack-bus-blink {
                    0%, 100% { opacity: 1;    box-shadow: 0 0 0 0 rgba(22,163,74,0.55); }
                    50%      { opacity: 0.55; box-shadow: 0 0 0 6px rgba(22,163,74,0); }
                }
            `}</style>

            {/* Header Card */}
            <div style={styles.header}>
                <div>
                    <h3 style={styles.titolo}>Linea {linea.codiceLinea || `ID ${linea.idLinea}`}</h3>
                    <p style={styles.sottoTitolo}>{linea.nomeLinea}</p>
                </div>
                <button onClick={onClose} style={styles.btnClose}>&times;</button>
            </div>

            {/* Badge stato corsa, coerente col linguaggio usato nel resto dell'app (CAPOLINEA / IN TRAGITTO) */}
            <div style={{
                ...styles.statoBadge,
                backgroundColor: corsaCompletata ? '#fee2e2' : '#dcfce7',
                color: corsaCompletata ? '#b91c1c' : '#15803d'
            }}>
                {!corsaCompletata && <span style={styles.statoBadgeDot} />}
                {corsaCompletata ? 'ARRIVATO A CAPOLINEA' : 'IN TRAGITTO — TEMPO REALE'}
            </div>

            <hr style={styles.divider} />

            {/* Timeline delle fermate */}
            <div style={styles.timelineContainer}>
                {fermateMappate.length === 0 ? (
                    <p style={styles.noData}>ERRORE: Nessuna fermata associata a questa linea sul DB !</p>
                ) : (
                    <div style={styles.timelineInner} ref={innerRef}>

                        {/* Icona del bus animata, sovrapposta alla linea, lampeggiante quando in movimento */}
                        {haIconaBus && (
                            <div style={{ ...styles.busIcon, top: `${yIconaBus}px` }}>
                                🚌
                            </div>
                        )}

                        {fermateMappate.map((fermata, index) => {
                            const isFirst = index === 0;
                            const isLast = index === fermateMappate.length - 1;
                            const dataTransito = orariTransito[index];
                            const transitata = !!dataTransito;

                            return (
                                <div key={fermata.id} style={styles.stepRow}>
                                    {/* Indicatore grafico timeline */}
                                    <div style={styles.timelineGraphic}>
                                        <div
                                            ref={(el) => { dotRefs.current[index] = el; }}
                                            style={{
                                                ...styles.dot,
                                                backgroundColor: isFirst || isLast ? '#003366' : '#fff',
                                                borderColor: '#003366',
                                                borderWidth: isFirst || isLast ? '3px' : '2px'
                                            }}
                                        />
                                        {!isLast && <div style={styles.line} />}
                                    </div>

                                    {/* Contenuto testuale fermata */}
                                    <div style={{ ...styles.fermataInfo, opacity: transitata ? 0.45 : 1 }}>
                                        <span style={{
                                            ...styles.nomeFermata,
                                            fontWeight: isFirst || isLast ? 'bold' : '500',
                                            color: isFirst || isLast ? '#003366' : '#1e293b'
                                        }}>
                                            {fermata.nome}
                                        </span>
                                        {isFirst && <span style={styles.tagCapolinea}> (Capolinea Partenza)</span>}
                                        {isLast && <span style={styles.tagCapolinea}> (Capolinea Arrivo)</span>}

                                        {transitata && (
                                            <div style={styles.transitatoText}>
                                                Transitato alle {dataTransito.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    card: {
        position: 'absolute',
        top: '50%',                  
        right: '25px',              
        transform: 'translateY(-50%)',
        width: '420px',              
        maxHeight: '82vh',
        backgroundColor: '#ffffff',
        zIndex: 1200,
        borderRadius: '16px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
        padding: '24px',
        fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        display: 'flex',
        flexDirection: 'column'
    },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
    titolo: { margin: 0, fontSize: '1.25rem', color: '#003366', fontWeight: 'bold' },
    sottoTitolo: { margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '500' },
    btnClose: { background: 'none', border: 'none', fontSize: '1.6rem', cursor: 'pointer', color: '#94a3b8' },
    divider: { border: 'none', borderBottom: '1px solid #e2e8f0', margin: '14px 0' },
    loadingText: { color: '#64748b', fontSize: '0.9rem', textAlign: 'center', margin: '15px 0' },
    errorText: { color: '#ef4444', fontSize: '0.88rem', margin: '10px 0' },
    noData: { color: '#64748b', fontSize: '0.85rem', fontStyle: 'italic', textAlign: 'center', padding: '15px 0' },
    timelineContainer: { overflowY: 'auto', paddingRight: '6px', marginTop: '6px' },
    timelineInner: { position: 'relative' },
    stepRow: { display: 'flex', alignItems: 'flex-start', minHeight: '46px' },
    timelineGraphic: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '14px', width: '16px' },
    dot: { width: '12px', height: '12px', borderRadius: '50%', borderStyle: 'solid', zIndex: 2, backgroundClip: 'padding-box' },
    line: { width: '2px', backgroundColor: '#cbd5e1', flexGrow: 1, marginTop: '-2px', marginBottom: '-2px', minHeight: '32px' },
    fermataInfo: { flexGrow: 1, fontSize: '0.9rem', paddingTop: '0px', transition: 'opacity 0.6s ease' },
    nomeFermata: { display: 'inline-block' },
    tagCapolinea: { fontSize: '0.75rem', color: '#0284c7', fontWeight: 'bold' },
    transitatoText: { fontSize: '0.68rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '2px' },
    statoBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        alignSelf: 'flex-start',
        marginTop: '10px',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '0.72rem',
        fontWeight: 'bold',
        letterSpacing: '0.3px'
    },
    statoBadgeDot: {
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        backgroundColor: '#16a34a',
        display: 'inline-block'
    },
    busIcon: {
        position: 'absolute',
        left: '-7px',
        transform: 'translateY(-50%)',
        fontSize: '22px',
        lineHeight: 1,
        zIndex: 3,
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        animation: 'utrack-bus-blink 1s ease-in-out infinite',
        transition: 'top 0.05s linear'
    }
};