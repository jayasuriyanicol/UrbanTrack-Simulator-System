import React, { useState, useEffect } from 'react';

export default function ItinerarioCorsa({ idLinea, onClose }) {
    const [linea, setLinea] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!idLinea) return;

        const fetchItinerarioLinea = async () => {
            setLoading(true);
            setError(null);

            try {
                // ? Fetch itinerario from backend API
                const res = await fetch(`http://localhost:8080/api/linee/${idLinea}`);
                if (!res.ok) {
                    throw new Error(`Errore Server: ${res.status}`);
                }
                const data = await res.json();
            
                setLinea(data);
            } catch (err) {
            
                setError("ATTENZIONE ! Impossibile recuperare i dettagli dell'itinerario dal DB !");
            } finally {
                setLoading(false);
            }
        };

        fetchItinerarioLinea();
    }, [idLinea]);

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

    // * Process the itinerary data to extract the list of stops (fermate)
    const listaPercorso = linea.percorso || linea.percorsoLinea || linea.fermate || [];

    const fermateMappate = listaPercorso.map((item, index) => {
        const f = item.fermata || item;
        return {
            id: f.idFermata || item.idPercorso || index,
            nome: f.nomeFermata || f.nome || `Fermata ${index + 1}`,
            progressivo: item.ordineFermata || item.progressivo || index + 1
        };
    });

    return (
        <div style={styles.card}>
            {/* Header Card */}
            <div style={styles.header}>
                <div>
                    <h3 style={styles.titolo}>Linea {linea.codiceLinea || `ID ${linea.idLinea}`}</h3>
                    <p style={styles.sottoTitolo}>{linea.nomeLinea}</p>
                </div>
                <button onClick={onClose} style={styles.btnClose}>&times;</button>
            </div>

            <hr style={styles.divider} />

            {/* Timeline delle fermate */}
            <div style={styles.timelineContainer}>
                {fermateMappate.length === 0 ? (
                    <p style={styles.noData}>ERRORE: Nessuna fermata associata a questa linea sul DB !</p>
                ) : (
                    fermateMappate.map((fermata, index) => {
                        const isFirst = index === 0;
                        const isLast = index === fermateMappate.length - 1;

                        return (
                            <div key={fermata.id} style={styles.stepRow}>
                                {/* Indicatore grafico timeline */}
                                <div style={styles.timelineGraphic}>
                                    <div style={{
                                        ...styles.dot,
                                        backgroundColor: isFirst || isLast ? '#003366' : '#fff',
                                        borderColor: '#003366',
                                        borderWidth: isFirst || isLast ? '3px' : '2px'
                                    }} />
                                    {!isLast && <div style={styles.line} />}
                                </div>

                                {/* Contenuto testuale fermata */}
                                <div style={styles.fermataInfo}>
                                    <span style={{
                                        ...styles.nomeFermata,
                                        fontWeight: isFirst || isLast ? 'bold' : '500',
                                        color: isFirst || isLast ? '#003366' : '#1e293b'
                                    }}>
                                        {fermata.nome}
                                    </span>
                                    {isFirst && <span style={styles.tagCapolinea}> (Capolinea Partenza)</span>}
                                    {isLast && <span style={styles.tagCapolinea}> (Capolinea Arrivo)</span>}
                                </div>
                            </div>
                        );
                    })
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
    stepRow: { display: 'flex', alignItems: 'flex-start', minHeight: '46px', position: 'relative' },
    timelineGraphic: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: '14px', width: '16px' },
    dot: { width: '12px', height: '12px', borderRadius: '50%', borderStyle: 'solid', zIndex: 2 },
    line: { width: '2px', backgroundColor: '#cbd5e1', flexGrow: 1, marginTop: '-2px', marginBottom: '-2px', minHeight: '32px' },
    fermataInfo: { flexGrow: 1, fontSize: '0.9rem', paddingTop: '0px' },
    nomeFermata: { display: 'inline-block' },
    tagCapolinea: { fontSize: '0.75rem', color: '#0284c7', fontWeight: 'bold' }
};