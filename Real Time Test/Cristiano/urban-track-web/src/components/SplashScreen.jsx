import React, { useEffect, useState } from 'react';
import { SPLASH_LOGO_URL, SPLASH_DURATA_MS, SPLASH_FADE_MS } from '../constants/appConstants';

export default function SplashScreen({ onFinished }) {
    // ? "uscendo" pilota la dissolvenza in uscita prima di smontare definitivamente lo splash
    const [uscendo, setUscendo] = useState(false);
    // ? Se il logo non si carica (path sbagliato, file mancante) mostriamo un fallback VISIBILE
    //   invece di nasconderlo silenziosamente, così l'errore si vede subito
    const [logoNonTrovato, setLogoNonTrovato] = useState(false);

    useEffect(() => {
        const timerUscita = setTimeout(() => setUscendo(true), SPLASH_DURATA_MS);
        const timerFine = setTimeout(() => {
            if (onFinished) onFinished();
        }, SPLASH_DURATA_MS + SPLASH_FADE_MS);

        return () => {
            clearTimeout(timerUscita);
            clearTimeout(timerFine);
        };
    }, [onFinished]);

    return (
        <div style={{ ...styles.overlay, opacity: uscendo ? 0 : 1 }}>
            <style>{`
                @keyframes utrack-splash-pulse {
                    0%   { transform: scale(1);    opacity: 1;   }
                    50%  { transform: scale(1.04); opacity: 0.85; }
                    100% { transform: scale(1);    opacity: 1;   }
                }
                @keyframes utrack-splash-dots {
                    0%, 80%, 100% { opacity: 0.25; }
                    40%           { opacity: 1;    }
                }
            `}</style>

            {logoNonTrovato ? (
                // Fallback testuale: se vedi QUESTO invece del logo, il path dell'immagine è sbagliato
                // (controlla che il file sia in public/assets, NON in src/assets)
                <div style={styles.logoFallback}>UrbanTrack</div>
            ) : (
                <img
                    src={SPLASH_LOGO_URL}
                    alt="UrbanTrack"
                    style={styles.logo}
                    onError={() => {
                        console.error(`[SplashScreen] Impossibile caricare il logo da "${SPLASH_LOGO_URL}". Verifica che il file sia in public/assets (non in src/assets).`);
                        setLogoNonTrovato(true);
                    }}
                />
            )}

            <div style={styles.loaderRow}>
                <span style={{ ...styles.dot, animationDelay: '0ms' }} />
                <span style={{ ...styles.dot, animationDelay: '160ms' }} />
                <span style={{ ...styles.dot, animationDelay: '320ms' }} />
            </div>
        </div>
    );
}

const styles = {
    overlay: {
        position: 'fixed',
        inset: 0,
        zIndex: 5000,
        backgroundColor: '#003366',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: `opacity ${SPLASH_FADE_MS}ms ease`,
        pointerEvents: 'none'
    },
    logo: {
        width: 'min(60vw, 340px)',
        animation: 'utrack-splash-pulse 2.4s ease-in-out infinite'
    },
    logoFallback: {
        fontSize: '2.6rem',
        fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        fontWeight: 'bold',
        fontStyle: 'italic',
        color: '#ffffff',
        letterSpacing: '0.5px',
        animation: 'utrack-splash-pulse 2.4s ease-in-out infinite'
    },
    loaderRow: {
        display: 'flex',
        gap: '8px',
        marginTop: '36px'
    },
    dot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        animation: 'utrack-splash-dots 1.1s ease-in-out infinite'
    }
};