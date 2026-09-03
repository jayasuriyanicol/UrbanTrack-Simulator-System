import React, { useEffect, useState } from 'react';
import { SPLASH_DURATA_MS, SPLASH_FADE_MS } from '../constants/appConstants';

import logoSplash from '../assets/logo-bus/urbantrack-logo-navy.png';

export default function SplashScreen({ onFinished }) {
    const [uscendo, setUscendo] = useState(false);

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

            <img
                src={logoSplash}
                alt="UrbanTrack"
                style={styles.logo}
            />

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
        backgroundColor: '#ffffff', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: `opacity ${SPLASH_FADE_MS}ms ease`,
        pointerEvents: 'none'
    },
    logo: {
        width: 'min(65vw, 340px)',
        height: 'auto',
        objectFit: 'contain',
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
        backgroundColor: '#003366', 
        animation: 'utrack-splash-dots 1.1s ease-in-out infinite'
    }
};