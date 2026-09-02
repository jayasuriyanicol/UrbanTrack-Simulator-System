import React, { useLayoutEffect, useRef, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import FasiAnimate from './FasiAnimate';
import busHeroImg from '../assets/image-bus/copertina.png';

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

export default function HomeSimulatore({ onVaiAllaMappa }) {
    const { buses = [] } = useBus() || {};
    const { lines = [] } = useLines() || {};

    const headerRef = useRef(null);
    const colonnaRef = useRef(null);

    const [misure, setMisure] = useState({ altezzaTotale: null, offsetTop: 0 });

    useLayoutEffect(() => {
        if (!colonnaRef.current || !headerRef.current) return;

        const ricalcola = () => {
            setMisure({
                altezzaTotale: colonnaRef.current.offsetHeight,
                offsetTop: headerRef.current.offsetHeight
            });
        };

        ricalcola();

        const resizeObserver = new ResizeObserver(ricalcola);
        resizeObserver.observe(colonnaRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    return (
        <div style={styles.pagina}>
            <div style={styles.hero}>
                <div style={styles.heroPattern} />

                <div style={styles.heroContenuto}>
                    <span style={styles.heroEyebrow}>SIMULAZIONE IN TEMPO REALE</span>
                    <h1 style={styles.heroTitolo}>
                        Guarda i bus muoversi<br />in tempo reale!
                    </h1>
                    <p style={styles.heroTesto}>
                        UrbanTrack simula il movimento di una flotta di autobus su percorsi reali,
                        mostrando posizione, fermate e arrivi aggiornati minuto per minuto.
                    </p>
                    <button style={styles.ctaButton} onClick={onVaiAllaMappa}>
                        🗺️ Vai alla mappa in tempo reale
                    </button>
                </div>

                <img src={busHeroImg} alt="UrbanTrack bus" style={styles.heroBusImg} />
            </div>

            <div style={styles.tickerBar}>
                <span style={styles.tickerItem}>🚌 {buses.length} bus monitorati</span>
                <span style={styles.tickerDivider} />
                <span style={styles.tickerItem}>🛣️ {lines.length} linee attive</span>
                <span style={styles.tickerDivider} />
                <span style={styles.tickerItem}>⚙️ Dati generati dal simulatore C++</span>
            </div>

            <div style={styles.sezioneSpiegazioneWrapper}>
            
                <div ref={colonnaRef} style={styles.sezioneSpiegazione}>
                    <div ref={headerRef}>
                        <h2 style={styles.titoloSezione}>Come funziona</h2>
                        <p style={styles.sottoTitoloSezione}>
                            Dal percorso su file alla mappa in tempo reale, in quattro passaggi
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
                        ℹ️ Questa è una piattaforma dimostrativa: le posizioni dei bus non provengono da GPS reali,
                        ma da un percorso predefinito simulato dal programma C++.
                    </div>
                </div>

                
                <div style={styles.fasiContainer}>
                    <FasiAnimate altezza={misure.altezzaTotale} offsetTop={misure.offsetTop} />
                </div>
            </div>
        </div>
    );
}

const styles = {
    pagina: { height: '100%', overflowY: 'auto', backgroundColor: '#f8fafc' },
    hero: {
        position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #003366 0%, #0a5aa8 100%)',
        borderRadius: '0 0 70px 0', padding: '56px 60px', minHeight: '380px', display: 'flex', alignItems: 'center'
    },
    heroPattern: { position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)', backgroundSize: '26px 26px', pointerEvents: 'none' },
    heroContenuto: { position: 'relative', zIndex: 2, maxWidth: '520px' },
    heroEyebrow: { display: 'inline-block', color: '#bfe0ff', fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '1.2px', marginBottom: '14px' },
    heroTitolo: { margin: 0, color: '#ffffff', fontSize: '2.6rem', lineHeight: 1.15, fontWeight: '800' },
    heroTesto: { color: '#dbeafe', fontSize: '0.98rem', lineHeight: 1.6, margin: '20px 0 28px 0' },
    ctaButton: { border: 'none', backgroundColor: '#ffffff', color: '#003366', fontWeight: 'bold', fontSize: '0.95rem', padding: '15px 26px', borderRadius: '12px', cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,0.18)', transition: 'transform 0.15s ease' },
    heroBusImg: { position: 'absolute', right: '-30px', bottom: '-38px', width: 'min(46vw, 620px)', zIndex: 1, filter: 'drop-shadow(0 20px 20px rgba(0,0,0,0.35))' },
    tickerBar: { display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 60px', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', fontSize: '0.82rem', color: '#475569', fontWeight: '600', flexWrap: 'wrap' },
    tickerItem: { whiteSpace: 'nowrap' },
    tickerDivider: { width: '1px', height: '14px', backgroundColor: '#cbd5e1' },
    sezioneSpiegazioneWrapper: {
        padding: '48px 60px 60px 60px',
        display: 'flex',
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        gap: '40px',
        flexWrap: 'wrap'
    },
    sezioneSpiegazione: { maxWidth: '560px', flex: '1 1 420px' },
    fasiContainer: { 
        flex: '1 1 420px', 
        display: 'flex', 
        justifyContent: 'center', 
        paddingRight: '5vw' 
    },
    titoloSezione: { margin: 0, fontSize: '1.5rem', color: '#003366', fontWeight: 'bold' },
    sottoTitoloSezione: { margin: '6px 0 30px 0', fontSize: '0.9rem', color: '#64748b' },
    stepList: {},
    stepRow: { display: 'flex', gap: '16px' },
    stepIndicatore: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    stepEmoji: { fontSize: '1.3rem', width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ffffff', border: '2px solid #003366', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    stepLine: { width: '2px', flexGrow: 1, backgroundColor: '#cbd5e1', minHeight: '24px' },
    stepTesto: { paddingBottom: '24px' },
    stepTitolo: { margin: '8px 0 4px 0', fontSize: '1rem', color: '#1e293b', fontWeight: '600' },
    stepDescrizione: { margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 },
    noteBox: { backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '14px 16px', fontSize: '0.82rem', color: '#1e40af' }
};