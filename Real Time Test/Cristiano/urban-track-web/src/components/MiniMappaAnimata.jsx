//  ?Route path for the mini-map animation, with a few stops (bus stops) along the way. The buses will follow this path in a loop, with a small delay between them to simulate real-time movement.
const PATH_D = "M20,150 C 60,95 65,55 95,60 S 155,145 185,105 S 235,25 270,45";

const FERMATE_STILIZZATE = [
    { x: 20, y: 150 },
    { x: 95, y: 60 },
    { x: 185, y: 105 },
    { x: 270, y: 45 }
];

export default function MiniMappaAnimata() {
    return (
        <div style={styles.card}>
            <span className="utrack-flow-number" aria-label="Fase 2 di 4">02</span>
            <div style={styles.badge}>
                <span style={styles.badgeDot} />
                LIVE
            </div>

            <svg viewBox="0 0 290 170" style={styles.svg}>
                {/* Tracciato stilizzato */}
                <path
                    id="utrack-mini-tracciato"
                    d={PATH_D}
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="1 9"
                />

                {/* Fermate geolocalizzate, con un piccolo "ping" pulsante */}
                {FERMATE_STILIZZATE.map((f, i) => (
                    <g key={i}>
                        <circle cx={f.x} cy={f.y} r="5" fill="none" stroke="#003366" strokeWidth="1.4" opacity="0.5">
                            <animate attributeName="r" values="5;15" dur="2.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.55;0" dur="2.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                        </circle>
                        <circle cx={f.x} cy={f.y} r="5" fill="#ffffff" stroke="#003366" strokeWidth="2" />
                    </g>
                ))}

                {/* Bus animati: seguono il tracciato tramite animateMotion, stesso sistema di
                    coordinate del path -> nessun disallineamento possibile */}
                <text fontSize="16" textAnchor="middle" dominantBaseline="central">
                    🚌
                    <animateMotion dur="7s" repeatCount="indefinite">
                        <mpath href="#utrack-mini-tracciato" />
                    </animateMotion>
                </text>
                <text fontSize="16" textAnchor="middle" dominantBaseline="central">
                    🚌
                    <animateMotion dur="7s" repeatCount="indefinite" begin="-3.5s">
                        <mpath href="#utrack-mini-tracciato" />
                    </animateMotion>
                </text>
            </svg>

            <p style={styles.caption}>Bus geolocalizzati in movimento tra le fermate</p>
        </div>
    );
}

const styles = {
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
        top: '14px',
        right: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: '0.65rem',
        fontWeight: 'bold',
        color: '#16a34a',
        letterSpacing: '0.5px'
    },
    badgeDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: '#16a34a'
    },
    svg: { width: '100%', height: 'auto', display: 'block' },
    caption: {
        margin: '4px 0 0 0',
        fontSize: '0.66rem',
        color: '#94a3b8',
        textAlign: 'center'
    }
};