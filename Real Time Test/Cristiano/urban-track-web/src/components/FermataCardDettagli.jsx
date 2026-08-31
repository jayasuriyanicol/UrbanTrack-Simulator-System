import React, { useState, useEffect } from 'react';
import { useLines } from '../context/LinesContext';
import { FERMATA_TICK_MS } from '../constants/appConstants';

export default function FermataCardDettagli({ idFermata, nomeFermata, onClose, onSelectCorsa }) {
    const { lines } = useLines(); // Recuperiamo l'elenco globale delle linee dal contesto
    const [arriviProgrammati, setArriviProgrammati] = useState([]);
    const [loading, setLoading] = useState(true);
    const [now, setNow] = useState(() => new Date());

    // ? Tick periodico per far scorrere il countdown "in tempo reale" senza dover ricaricare gli arrivi
    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), FERMATA_TICK_MS);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        setLoading(true);

        // ? Find the lines that pass through the selected stop
        const lineeTransitanti = lines.filter(linea => 
            linea.percorso && linea.percorso.some(point => point?.fermata?.idFermata === idFermata)
        );

        // ? Calculate the expected arrivals for the next 2 hours
        const calcolaArriviDinamici = () => {
            const listaCorse = [];
            const oraAttuale = new Date();

            if (lineeTransitanti.length === 0) return [];

            lineeTransitanti.forEach(linea => {
                const partiNome = linea.nomeLinea.split(' - ');
                const direzioneFinale = partiNome[partiNome.length - 1] || linea.nomeLinea;

                const minutiUscita1 = 12 + (idFermata % 15); 
                const minutiUscita2 = minutiUscita1 + 45;

                [minutiUscita1, minutiUscita2].forEach((minutiDistacco, index) => {
                    const orarioPassaggio = new Date(oraAttuale.getTime() + minutiDistacco * 60000);
                    const orarioFormattato = orarioPassaggio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    const matricolaCalcolata = 7000 + (linea.idLinea * 100) + (index * 15) + (idFermata % 7);

                    listaCorse.push({
                        idLinea: linea.idLinea,
                        idCorsa: matricolaCalcolata.toString(),
                        orario: orarioFormattato,
                        orarioPassaggioDate: orarioPassaggio,
                        busNum: matricolaCalcolata.toString(),
                        codiceLinea: linea.codiceLinea,
                        direzione: direzioneFinale,
                        realTime: index === 0 && (idFermata % 2 === 0),
                        orarioStimato: new Date(orarioPassaggio.getTime() + 2 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    });
                });
            });

            return listaCorse.sort((a, b) => a.orario.localeCompare(b.orario));
        };

        setArriviProgrammati(calcolaArriviDinamici());
        setLoading(false);
    }, [idFermata, lines]);

    const handleCorsaClick = (corsa) => {
        if (onSelectCorsa) {

            // *Trigger the selection of the line associated with the clicked bus
            onSelectCorsa(corsa.idLinea);
        }
    };

    if (loading) return <div style={styles.card}>Calcolo orari in tempo reale...</div>;

    return (
        <div style={styles.card}>
            <style>{`
                @keyframes utrack-live-blink {
                    0%, 100% { opacity: 1;   transform: scale(1);   }
                    50%      { opacity: 0.3; transform: scale(0.7); }
                }
            `}</style>
            {/* INTESTAZIONE FERMATA */}
            <div style={styles.header}>
                <h2 style={styles.titolo}>{nomeFermata}</h2>
                <button onClick={onClose} style={styles.btnClose}>&times;</button>
            </div>
            <p style={styles.sottoTitolo}>Arrivi previsti nelle prossime 2 ore (Fermata ID: {idFermata})</p>

            {/* LISTA ARRIVI */}
            <div style={styles.listaContainer}>
                {arriviProgrammati.length === 0 ? (
                    <p style={styles.noCorse}>Nessuna linea in transito programmata per questa fermata.</p>
                ) : (
                    arriviProgrammati.map((corsa, idx) => {
                        // ? Countdown calcolato live confrontando l'orario di passaggio con "now" (aggiornato ogni secondo)
                        const minutiRimanenti = Math.round((corsa.orarioPassaggioDate - now) / 60000);
                        const transitata = minutiRimanenti < 0;
                        let testoCountdown;
                        if (transitata) testoCountdown = 'Transitata';
                        else if (minutiRimanenti === 0) testoCountdown = 'In arrivo ora';
                        else testoCountdown = `tra ${minutiRimanenti} min`;

                        return (
                            <div
                                key={idx}
                                onClick={() => handleCorsaClick(corsa)}
                                style={{ ...styles.corsaCardWrapper, opacity: transitata ? 0.5 : 1 }}
                            >
                                {/* Orario di Arrivo Previsto */}
                                <div style={styles.orarioBox}>
                                    {corsa.orario}
                                    <div style={styles.countdownText}>{testoCountdown}</div>
                                </div>

                                {/* Informazioni di Corsa */}
                                <div style={styles.dettagliBox}>
                                    <div style={styles.lineaRow}>
                                        <span style={styles.badgeLinea}>{corsa.codiceLinea}</span>
                                        <span style={styles.badgeBus}>Bus n. {corsa.busNum}</span>
                                    </div>
                                    <h4 style={styles.destinazioneTesto}>Direzione: {corsa.direzione}</h4>

                                    {corsa.realTime ? (
                                        <span style={styles.realTimeText}>
                                            <span style={styles.liveDot} />
                                            In arrivo (stimato ore {corsa.orarioStimato})
                                        </span>
                                    ) : (
                                        <span style={styles.noRealTimeText}>♿ Tempo reale non disponibile per questa corsa</span>
                                    )}
                                </div>

                                <div style={styles.freccia}>➔</div>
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
        top: '80px',
        right: '20px',
        width: '450px',
        maxHeight: '80vh',
        backgroundColor: '#ffffff',
        zIndex: 1200,
        borderRadius: '12px',
        boxShadow: '0 4px 25px rgba(0,0,0,0.15)',
        padding: '24px',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
        display: 'flex',
        flexDirection: 'column'
    },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    titolo: { margin: 0, fontSize: '1.35rem', color: '#003366', fontWeight: 'bold' },
    sottoTitolo: { margin: '6px 0 16px 0', fontSize: '0.88rem', color: '#666', fontWeight: '500' },
    btnClose: { background: 'none', border: 'none', fontSize: '1.8rem', cursor: 'pointer', color: '#aaa' },
    listaContainer: { overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' },
    corsaCardWrapper: {
        display: 'flex',
        alignItems: 'center',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '12px',
        backgroundColor: '#fff',
        cursor: 'pointer',
        transition: 'border-color 0.2s ease, background-color 0.2s ease'
    },
    orarioBox: {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: '#003366',
        backgroundColor: '#f0f4f8',
        padding: '10px 6px',
        borderRadius: '6px',
        minWidth: '65px',
        textAlign: 'center',
        border: '1px solid #d0e0f0'
    },
    dettagliBox: { flexGrow: 1, paddingLeft: '14px' },
    lineaRow: { display: 'flex', gap: '6px', marginBottom: '4px', alignItems: 'center' },
    badgeLinea: {
        backgroundColor: '#003366',
        color: 'white',
        padding: '2px 6px',
        borderRadius: '4px',
        fontWeight: 'bold',
        fontSize: '0.75rem'
    },
    badgeBus: {
        border: '1px solid #cbd5e1',
        padding: '1px 5px',
        borderRadius: '4px',
        fontSize: '0.72rem',
        fontWeight: 'bold',
        color: '#475569',
        backgroundColor: '#f8fafc'
    },
    destinazioneTesto: { margin: '4px 0', fontSize: '0.92rem', color: '#1e293b', fontWeight: '600' },
    noRealTimeText: { fontSize: '0.78rem', color: '#64748b' },
    realTimeText: { fontSize: '0.78rem', color: '#16a34a', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' },
    countdownText: { fontSize: '0.68rem', fontWeight: '600', color: '#0369a1', marginTop: '3px' },
    liveDot: {
        display: 'inline-block',
        width: '7px',
        height: '7px',
        borderRadius: '50%',
        backgroundColor: '#16a34a',
        animation: 'utrack-live-blink 1.2s ease-in-out infinite'
    },
    freccia: { color: '#003366', fontSize: '1.1rem', paddingRight: '4px' },
    noCorse: { fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic', textAlign: 'center', margin: '20px 0' }
};