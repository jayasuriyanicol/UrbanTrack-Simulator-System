import MiniMappaAnimata from './MiniMappaAnimata';

const RIGHE_FILE = ['41.9027, 12.4963', '41.9031, 12.4969', '41.9038, 12.4972', '41.9044, 12.4978'];
const STRINGA_BINARIA = '01011010010110';

// ? Small card "file of coordinates" with a few lines of text that pulse in sequence
function FaseFile() {
    return (
        <div style={styles.card}>
            <span className="utrack-flow-number" aria-label="Fase 1 di 4">01</span>
            <div style={styles.badge}><span style={styles.badgeDot} />FILE</div>
            <div style={styles.fileBox}>
                {RIGHE_FILE.map((riga, i) => (
                    <div key={i} style={{ ...styles.fileRiga, animationDelay: `${i * 0.5}s` }}>
                        {riga}
                    </div>
                ))}
            </div>
            <p style={styles.caption}>Coordinate lat/lon lette dal percorso su file</p>
        </div>
    );
}

// ?Small card "backend" with a box of binary data that pulses in sequence, to give the idea of sending data via HTTP to the server
function FaseBackend() {
    return (
        <div style={styles.card}>
            <span className="utrack-flow-number" aria-label="Fase 3 di 4">03</span>
            <div style={styles.badge}><span style={styles.badgeDot} />DATI</div>
            <div style={styles.binarioBox}>
                {STRINGA_BINARIA.split('').map((bit, i) => (
                    <span key={i} style={{ ...styles.binarioChar, animationDelay: `${i * 0.08}s` }}>
                        {bit}
                    </span>
                ))}
            </div>
            <p style={styles.caption}>Posizione inviata via HTTP al server</p>
        </div>
    );
}

// ?Small card "notification" with a bell and a phone with a red dot, animated to give the idea of a real-time notification via WebSocket
//   per dare l'idea dell'aggiornamento istantaneo via WebSocket
function FaseNotifica() {
    return (
        <div style={styles.card}>
            <span className="utrack-flow-number" aria-label="Fase 4 di 4">04</span>
            <div style={styles.badge}><span style={styles.badgeDot} />LIVE</div>
            <div style={styles.notificaBox}>
                <span style={styles.campanella}>🔔</span>
                <span style={styles.telefonoWrapper}>
                    📱
                    <span style={styles.puntinoNotifica} />
                </span>
            </div>
            <p style={styles.caption}>Mappa e card aggiornate all'istante</p>
        </div>
    );
}

// ? high and low-level component that shows the four phases of the simulation in a vertical column, with arrows connecting them
export default function FasiAnimate({ altezza, offsetTop = 0 }) {
    return (
        <div
            style={{
                ...styles.wrapper,
                height: altezza ? `${altezza}px` : 'auto',
                paddingTop: `${offsetTop}px`
            }}
        >
            <style>{`
                @keyframes utrack-file-scan {
                    0%, 100% { background-color: transparent; color: #1e293b; }
                    50%      { background-color: rgba(0,51,102,0.09); color: #003366; }
                }
                @keyframes utrack-bit-pulse {
                    0%, 100% { opacity: 0.25; transform: translateY(0); }
                    50%      { opacity: 1;    transform: translateY(-1px); }
                }
                @keyframes utrack-bell-shake {
                    0%, 100% { transform: rotate(0deg); }
                    10%      { transform: rotate(-14deg); }
                    20%      { transform: rotate(12deg); }
                    30%      { transform: rotate(-8deg); }
                    40%      { transform: rotate(5deg); }
                    50%, 100% { transform: rotate(0deg); }
                }
                @keyframes utrack-badge-pulse {
                    0%, 100% { transform: scale(1);   opacity: 1;   }
                    50%      { transform: scale(1.4); opacity: 0.6; }
                }
                @keyframes utrack-freccia-nudge {
                    0%, 100% { transform: translate(0, 0);   opacity: 0.55; }
                    50%      { transform: translate(6px, 6px); opacity: 1;    }
                }
                @keyframes utrack-number-arrive {
                    from { opacity: 0; transform: translateY(3px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .utrack-flow-number {
                    position: absolute;
                    top: 9px;
                    left: 10px;
                    display: grid;
                    place-items: center;
                    width: 23px;
                    height: 23px;
                    border: 1px solid #dbe7f2;
                    border-radius: 7px;
                    background: #f4f8fc;
                    color: #54708e;
                    font: 600 10px/1 Arial, sans-serif;
                    letter-spacing: .2px;
                    animation: utrack-number-arrive .5s ease-out both;
                }
                .utrack-flow-file .utrack-flow-number { animation-delay: .05s; }
                .utrack-flow-map .utrack-flow-number { animation-delay: .2s; }
                .utrack-flow-backend .utrack-flow-number { animation-delay: .35s; }
                .utrack-flow-notification .utrack-flow-number { animation-delay: .5s; }
                .utrack-flow-grid {
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) 36px minmax(0, 1fr);
                    grid-template-rows: minmax(170px, 1fr) 36px minmax(170px, 1fr);
                    gap: 12px;
                    width: 100%;
                    height: 100%;
                }
                .utrack-flow-file { grid-area: 1 / 1; }
                .utrack-flow-map { grid-area: 1 / 3; }
                .utrack-flow-backend { grid-area: 3 / 3; }
                .utrack-flow-notification { grid-area: 3 / 1; }
                .utrack-flow-arrow {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #94a3b8;
                    font-size: 1.5rem;
                    font-weight: 500;
                    animation: utrack-freccia-nudge 1.6s ease-in-out infinite;
                }
                .utrack-flow-arrow-right { grid-area: 1 / 2; }
                .utrack-flow-arrow-down { grid-area: 2 / 3; }
                .utrack-flow-arrow-left { grid-area: 3 / 2; }
                .utrack-flow-mobile-arrow { display: none; }
                @media (max-width: 700px) {
                    .utrack-flow-grid {
                        grid-template-columns: minmax(0, 1fr);
                        grid-template-rows: none;
                        grid-auto-rows: auto;
                        gap: 10px;
                    }
                    .utrack-flow-file { grid-area: auto; }
                    .utrack-flow-map { grid-area: auto; }
                    .utrack-flow-backend { grid-area: auto; }
                    .utrack-flow-notification { grid-area: auto; }
                    .utrack-flow-file,
                    .utrack-flow-map,
                    .utrack-flow-backend,
                    .utrack-flow-notification { min-height: 150px; }
                    .utrack-flow-arrow-right,
                    .utrack-flow-arrow-down,
                    .utrack-flow-arrow-left {
                        grid-area: auto;
                        min-height: 24px;
                        animation: none;
                    }
                    .utrack-flow-desktop-arrow { display: none; }
                    .utrack-flow-mobile-arrow { display: inline; }
                }
            `}</style>

            <div className="utrack-flow-grid">
                <div className="utrack-flow-file"><FaseFile /></div>
                <div className="utrack-flow-arrow utrack-flow-arrow-right">
                    <span className="utrack-flow-desktop-arrow">→</span>
                    <span className="utrack-flow-mobile-arrow">↓</span>
                </div>
                <div className="utrack-flow-map"><MiniMappaAnimata /></div>
                <div className="utrack-flow-arrow utrack-flow-arrow-down">
                    <span className="utrack-flow-desktop-arrow">↓</span>
                    <span className="utrack-flow-mobile-arrow">↓</span>
                </div>
                <div className="utrack-flow-backend"><FaseBackend /></div>
                <div className="utrack-flow-arrow utrack-flow-arrow-left">
                    <span className="utrack-flow-desktop-arrow">←</span>
                    <span className="utrack-flow-mobile-arrow">↓</span>
                </div>
                <div className="utrack-flow-notification"><FaseNotifica /></div>
            </div>
        </div>
    );
}

const styles = {
    wrapper: {
        width: '100%',
        boxSizing: 'border-box',
        overflow: 'visible'
    },

    card: {
        position: 'relative',
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '10px',
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
    },
    badge: {
        position: 'absolute',
        top: '10px',
        right: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: '0.6rem',
        fontWeight: 'bold',
        color: '#16a34a',
        letterSpacing: '0.5px'
    },
    badgeDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: '#16a34a',
        animation: 'utrack-badge-pulse 1.4s ease-in-out infinite'
    },
    caption: { margin: '6px 0 0 0', fontSize: '0.66rem', color: '#94a3b8', textAlign: 'center' },

    // Fase 1: file di coordinate
    fileBox: {
        marginTop: '16px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '6px 8px',
        fontFamily: '"Courier New", monospace',
        fontSize: '0.66rem'
    },
    fileRiga: {
        padding: '1px 4px',
        borderRadius: '4px',
        animation: 'utrack-file-scan 2s ease-in-out infinite'
    },

    // Fase 3: dati binari
    binarioBox: {
        marginTop: '16px',
        backgroundColor: '#0f172a',
        borderRadius: '8px',
        padding: '10px 8px',
        textAlign: 'center',
        fontFamily: '"Courier New", monospace',
        fontSize: '0.78rem',
        letterSpacing: '2px'
    },
    binarioChar: {
        display: 'inline-block',
        color: '#4ade80',
        animation: 'utrack-bit-pulse 1.4s ease-in-out infinite'
    },

    // Fase 4: notifica
    notificaBox: {
        marginTop: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: '6px 0'
    },
    campanella: {
        fontSize: '1.6rem',
        display: 'inline-block',
        transformOrigin: 'top center',
        animation: 'utrack-bell-shake 2.6s ease-in-out infinite'
    },
    telefonoWrapper: { position: 'relative', fontSize: '1.6rem', display: 'inline-block' },
    puntinoNotifica: {
        position: 'absolute',
        top: '-2px',
        right: '-2px',
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: '#ef4444',
        border: '2px solid #ffffff',
        animation: 'utrack-badge-pulse 1.4s ease-in-out infinite'
    },


};