import { useLayoutEffect, useRef, useState } from 'react';
import { useBus } from '../context/BusContext';
import { useLines } from '../context/LinesContext';
import FasiAnimate from './FasiAnimate';
import busHeroImg from '../assets/image-bus/copertina.png';
import { Paper, Title, Text, Button, Group, Badge, Stack } from '@mantine/core';


const FASI_SIMULATORE = [
    {
        icona: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#003366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>,
        titolo: 'Acquisizione Dati',
        testo: 'Lettura sequenziale delle coordinate GPS dal tracciato sorgente (es. percorsoFiumicinoLidoCentro.txt).'
    },
    {
        icona: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#003366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>,
        titolo: 'Elaborazione Posizione',
        testo: "Calcolo vettoriale dell'avanzamento dei veicoli lungo l'asse viario a intervalli regolari."
    },
    {
        icona: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#003366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>,
        titolo: 'Trasmissione REST',
        testo: 'Sincronizzazione dei pacchetti dati con il database centrale PostgreSQL tramite API Spring Boot.'
    },
    {
        icona: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#003366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>,
        titolo: 'Broadcasting WSS',
        testo: 'Propagazione degli aggiornamenti ai client connessi tramite protocollo WebSocket per rendering real-time.'
    }
];

export default function HomeSimulatore({ onVaiAllaMappa, isLoggedIn, isAdmin, userName, onApriPannello }) {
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

    // *Locked Panel with Lock Icon
    const PannelloBloccato = () => (
        <Paper p="xl" radius="md" style={styles.pannelloBloccato}>
            <Stack align="center" spacing="xs" justify="center" style={{ height: '100%' }}>
                <div style={styles.iconaLucchetto}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6c757d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                </div>
                <Title order={4} c="#002147">Permessi Insufficienti</Title>
                <Text size="sm" c="dimmed" ta="center" maw={450}>
                    {isLoggedIn
                        ? 'Il tuo account è autenticato e abilitato alle funzioni operative.'
                        : 'Verifica il tuo account ed effettua l’accesso per usare la Control Room.'}
                </Text>
                <Badge color="red" variant="light" mt="sm">Accesso Negato</Badge>
            </Stack>
        </Paper>
    );

    // *Unlocked Panel with Operator Icon
    const PannelloOperativo = () => (
        <Paper p="xl" radius="md" withBorder shadow="sm" style={styles.pannelloSbloccato}>
            <Group justify="space-between" align="center" wrap="nowrap" style={{ height: '100%' }}>
                <Group wrap="nowrap" spacing="md">
                    {/* Operator icon */}
                    <div style={{
                        width: '54px', height: '54px', borderRadius: '50%',
                        backgroundColor: '#e6f0fa', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: '#002147', flexShrink: 0
                    }}>
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <div>
                        <Group spacing="xs" mb={4}>
                            <Title order={4} c="#002147">Operatore: {userName || 'Autenticato'}</Title>
                            <Badge color="green" variant="filled">Online</Badge>
                        </Group>
                        <Text size="sm" c="dimmed" maw={400}>
                            Connessione crittografata stabilita. Modulo di controllo remoto pronto. Apri la Control Room per gestire la flotta.
                        </Text>
                    </div>
                </Group>
                
                <Button 
                    style={{ backgroundColor: '#002147' }}
                    radius="md"
                    size="md"
                    onClick={onApriPannello}
                    leftSection={
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        </svg>
                    }
                >
                    Control Room
                </Button>
            </Group>
        </Paper>
    );

    // * Information Widget for Server Status
    const StatoServerWidget = () => (
        <Paper p="lg" radius="md" withBorder shadow="sm" style={{ backgroundColor: '#ffffff', height: '100%', minHeight: '185px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Title order={5} c="#002147" mb="lg">Stato Connessione</Title>
            <Stack spacing="sm">
                <Group justify="space-between">
                    <Text size="sm" c="dimmed">Database Core</Text>
                    <Badge color="teal" variant="dot">Connesso</Badge>
                </Group>
                <Group justify="space-between">
                    <Text size="sm" c="dimmed">WebSocket WSS</Text>
                    <Badge color="teal" variant="dot">Attivo</Badge>
                </Group>
                <Group justify="space-between">
                    <Text size="sm" c="dimmed">Latenza Server</Text>
                    <Text size="sm" fw={600} c="#002147">~ 18 ms</Text>
                </Group>
            </Stack>
        </Paper>
    );

    return (
        <div style={styles.pagina}>
            <div style={styles.hero}>
                <div style={styles.heroPattern} />

                <div style={styles.heroContenuto}>
                    <span style={styles.heroEyebrow}>SISTEMA DI TELEMETRIA</span>
                    <h1 style={styles.heroTitolo}>
                        Monitoraggio Flotta<br />in Tempo Reale
                    </h1>
                    <p style={styles.heroTesto}>
                        UrbanTrack elabora flussi di coordinate GPS in tempo reale, garantendo il tracciamento millimetrico dei veicoli in servizio.
                    </p>
                    <button style={styles.ctaButton} onClick={onVaiAllaMappa}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '8px', verticalAlign: 'text-bottom'}}>
                            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
                            <line x1="8" y1="2" x2="8" y2="18"></line>
                            <line x1="16" y1="6" x2="16" y2="22"></line>
                        </svg>
                        Accedi alla mappa interattiva
                    </button>
                </div>

                <img src={busHeroImg} alt="UrbanTrack bus" style={styles.heroBusImg} />
            </div>

            <div style={styles.tickerBar}>
                <span style={styles.tickerItem}>" {buses.length} Nodi Attivi</span>
                <span style={styles.tickerDivider} />
                <span style={styles.tickerItem}>" {lines.length} Tratte Configurate</span>
                <span style={styles.tickerDivider} />
                <span style={styles.tickerItem}>" Sorgente: SimEngine C++</span>
            </div>

            {/* Operational Control Panel */}
            <div style={styles.sezionePannello}>
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                    {/* Main panel (left - 70%) */}
                    <div style={{ flex: '2 1 600px' }}>
                        {isLoggedIn && isAdmin ? <PannelloOperativo /> : <PannelloBloccato />}
                    </div>
                    {/* Secondary panel (right - 30%) */}
                    <div style={{ flex: '1 1 300px' }}>
                        <StatoServerWidget />
                    </div>
                </div>
            </div>

            <div style={styles.sezioneSpiegazioneWrapper}>
                
                <div ref={colonnaRef} style={styles.sezioneSpiegazione}>
                    <div ref={headerRef}>
                        <h2 style={styles.titoloSezione}>Architettura di Sistema</h2>
                        <p style={styles.sottoTitoloSezione}>
                            Flusso dati dal generatore di coordinate al rendering vettoriale
                        </p>
                    </div>

                    <div style={styles.stepList}>
                        {FASI_SIMULATORE.map((fase, index) => (
                            <div key={index} style={styles.stepRow}>
                                <div style={styles.stepIndicatore}>
                        {/* SVG icons instead of emojis */}
                                    <span style={styles.stepEmoji}>
                                        {fase.icona}
                                    </span>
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
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px', verticalAlign: 'text-bottom' }}>
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                        Ambiente di Staging: l'attuale flusso dati è generato da un engine deterministico locale a scopo di test e non riflette il reale stato del traffico.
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
    
    sezionePannello: { padding: '30px 60px 0 60px' },
    pannelloBloccato: {
        backgroundColor: 'rgba(241, 243, 245, 0.6)',
        border: '1px dashed #ced4da',
        backdropFilter: 'blur(4px)',
        height: '100%',
        minHeight: '185px'
    },
    iconaLucchetto: {
        width: '54px',
        height: '54px',
        borderRadius: '50%',
        backgroundColor: '#e9ecef',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '4px'
    },
    pannelloSbloccato: {
        backgroundColor: '#ffffff',
        borderLeft: '4px solid #002147',
        height: '100%',
        minHeight: '185px'
    },

    sezioneSpiegazioneWrapper: {
        padding: '30px 60px 60px 60px',
        display: 'flex',
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        gap: '40px',
        flexWrap: 'wrap'
    },
    sezioneSpiegazione: { maxWidth: '560px', flex: '1 1 420px' },
    fasiContainer: {
        flex: '1 1 520px',
        display: 'flex',
        alignItems: 'stretch'
    },
    titoloSezione: { margin: 0, fontSize: '1.5rem', color: '#003366', fontWeight: 'bold' },
    sottoTitoloSezione: { margin: '6px 0 30px 0', fontSize: '0.9rem', color: '#64748b' },
    stepList: {},
    stepRow: { display: 'flex', gap: '16px' },
    stepIndicatore: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    stepEmoji: { width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#ffffff', border: '2px solid #003366', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    stepLine: { width: '2px', flexGrow: 1, backgroundColor: '#cbd5e1', minHeight: '24px' },
    stepTesto: { paddingBottom: '24px' },
    stepTitolo: { margin: '8px 0 4px 0', fontSize: '1rem', color: '#1e293b', fontWeight: '600' },
    stepDescrizione: { margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 },
    noteBox: { backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '14px 16px', fontSize: '0.82rem', color: '#1e40af' }
};