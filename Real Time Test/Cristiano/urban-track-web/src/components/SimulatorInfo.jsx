import React from 'react';

const FASI_SIMULATORE = [
    {
        emoji: '📍',
        titolo: 'Percorso da file',
        testo: 'Il simulatore in C++ legge un file di coordinate (es. percorsoFiumicinoLidoCentro.txt) che descrive punto per punto la tratta da percorrere.'
    },
    {
        emoji: '🚌',
        titolo: 'Movimento simulato',
        testo: "Il programma calcola la posizione del bus lungo il percorso ad intervalli regolari, simulandone l'avanzamento reale sulla tratta."
    },
    {
        emoji: '📡',
        titolo: 'Invio al backend',
        testo: 'Ad ogni intervallo, la posizione calcolata viene inviata via HTTP al server Java (Spring Boot), che la salva nel database.'
    },
    {
        emoji: '🔔',
        titolo: 'Notifica in tempo reale',
        testo: 'Il backend inoltra subito il nuovo dato via WebSocket, così la mappa e le card sul frontend si aggiornano senza bisogno di ricaricare la pagina.'
    }
];

export default function SimulatorInfo() {
    return (
        <div style={styles.container}>
            <div style={styles.headerBlock}>
                <h2 style={styles.titolo}>Il Simulatore</h2>
                <p style={styles.sottoTitolo}>
                    Come funziona la simulazione del movimento dei bus, dal percorso su file alla mappa in tempo reale
                </p>
            </div>

            <div style={styles.stepList}>
                {FASI_SIMULATORE.map((fase, index) => (
                    <div key={fase.titolo} style={styles.stepRow}>
                        <div style={styles.stepIndicatore}>
                            <span style={styles.stepEmoji}>{fase.emoji}</span>
                            {index < FASI_SIMULATORE.length - 1 && <div style={styles.stepLine} />}
                        </div>
                        <div style={styles.stepTesto}>
                            <h3 style={styles.stepTitolo}>{fase.titolo}</h3>
                            <p style={styles.stepDescrizione}>{fase.testo}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div style={styles.noteBox}>
                ℹ️ Questa è una piattaforma dimostrativa: le posizioni dei bus non provengono da GPS reali, ma da un percorso predefinito simulato dal programma C++.
            </div>
        </div>
    );
}

const styles = {
    container: {
        height: '100%',
        overflowY: 'auto',
        padding: '32px 40px',
        backgroundColor: '#f8fafc',
        boxSizing: 'border-box'
    },
    headerBlock: { marginBottom: '28px' },
    titolo: { margin: 0, fontSize: '1.6rem', color: '#003366', fontWeight: 'bold' },
    sottoTitolo: { margin: '6px 0 0 0', fontSize: '0.9rem', color: '#64748b', maxWidth: '560px' },
    stepList: { maxWidth: '560px' },
    stepRow: { display: 'flex', gap: '16px' },
    stepIndicatore: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    stepEmoji: {
        fontSize: '1.3rem',
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        border: '2px solid #003366',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
    },
    stepLine: { width: '2px', flexGrow: 1, backgroundColor: '#cbd5e1', minHeight: '24px' },
    stepTesto: { paddingBottom: '24px' },
    stepTitolo: { margin: '8px 0 4px 0', fontSize: '1rem', color: '#1e293b', fontWeight: '600' },
    stepDescrizione: { margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }
};