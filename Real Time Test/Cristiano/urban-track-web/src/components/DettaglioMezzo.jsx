import React, { useState } from 'react';

// ?Page of details for a single vehicle model, 
// *showing: the producer's logo, the fleet number, the capacity, 
// *and below that a row of photos of the vehicle (centered, large, clickable for full-screen zoom).

export default function DettaglioMezzo({ modello, onIndietro }) {
    const [immagineZoom, setImmagineZoom] = useState(null);

    if (!modello) return null;

    return (
        <div style={styles.container}>
            <button style={styles.bottoneIndietro} onClick={onIndietro}>
                ‹ Torna al parco mezzi
            </button>

            <div style={styles.intestazione}>
                {modello.logoProduttore ? (
                    <img src={modello.logoProduttore} alt={modello.produttore} style={styles.logoProduttoreImg} />
                ) : (
                    <div style={styles.logoProduttoreFallback}>{modello.produttore}</div>
                )}

                <h2 style={styles.nomeModello}>{modello.nome}</h2>

                <div style={styles.chipRow}>
                    <span style={styles.chip}>🚌 Flotta n° {modello.numeroFlotta}</span>
                    <span style={styles.chip}>🧍 {modello.capienza}</span>
                </div>

                <p style={styles.descrizione}>{modello.descrizione}</p>
            </div>

            <div style={styles.sezioneFoto}>
                <h3 style={styles.titoloFoto}>Foto del mezzo</h3>
                <p style={styles.sottotitoloFoto}>Clicca su una foto per ingrandirla</p>

                <div style={styles.righeFoto}>
                    {modello.foto.map((src, i) => (
                        <button
                            key={i}
                            style={styles.miniaturaBottone}
                            onClick={() => setImmagineZoom(src)}
                            aria-label={`Ingrandisci foto ${i + 1} di ${modello.nome}`}
                        >
                            <img src={src} alt={`${modello.nome} - foto ${i + 1}`} style={styles.miniaturaImg} />
                        </button>
                    ))}
                </div>
            </div>

            {immagineZoom && (
                <div style={styles.overlayZoom} onClick={() => setImmagineZoom(null)}>
                    <button style={styles.chiudiZoom} onClick={() => setImmagineZoom(null)} aria-label="Chiudi">✕</button>
                    <img src={immagineZoom} alt={modello.nome} style={styles.immagineZoomata} onClick={(e) => e.stopPropagation()} />
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        height: '100%',
        overflowY: 'auto',
        padding: '28px 40px 60px 40px',
        backgroundColor: '#f8fafc',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    },

    bottoneIndietro: {
        alignSelf: 'flex-start',
        border: 'none',
        background: 'transparent',
        color: '#003366',
        fontWeight: '700',
        fontSize: '0.9rem',
        cursor: 'pointer',
        padding: '6px 4px',
        marginBottom: '18px'
    },

    intestazione: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        maxWidth: '620px',
        width: '100%'
    },

    // DEFINIZIONE UNICA DEL LOGO
    logoProduttoreImg: { 
        height: '110px',
        minHeight: '110px',
        width: 'auto',
        maxWidth: '350px',
        objectFit: 'contain', 
        marginBottom: '16px',
        transform: 'scale(1.4)', // Ingrandisce il logo ignorando i bordi trasparenti
        transformOrigin: 'center bottom'
    },

    logoProduttoreFallback: {
        display: 'inline-block',
        border: '2px solid #003366',
        color: '#003366',
        fontWeight: '800',
        fontSize: '0.85rem',
        letterSpacing: '1.5px',
        padding: '6px 16px',
        borderRadius: '8px',
        marginBottom: '14px'
    },
    nomeModello: { margin: '0 0 12px 0', fontSize: '1.6rem', color: '#1e293b', fontWeight: '800' },
    chipRow: { display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '16px' },
    chip: {
        backgroundColor: '#eff6ff',
        border: '1px solid #bfdbfe',
        color: '#1e40af',
        fontWeight: '700',
        fontSize: '0.82rem',
        padding: '7px 14px',
        borderRadius: '999px'
    },
    descrizione: { margin: 0, fontSize: '0.92rem', color: '#64748b', lineHeight: 1.6 },

    sezioneFoto: {
        marginTop: '40px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    },
    titoloFoto: { margin: 0, fontSize: '1.1rem', color: '#003366', fontWeight: 'bold' },
    sottotitoloFoto: { margin: '4px 0 24px 0', fontSize: '0.82rem', color: '#94a3b8' },

    righeFoto: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '20px',
        width: '100%',
        maxWidth: '1000px'
    },
    miniaturaBottone: {
        border: '1px solid #e2e8f0',
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        padding: '10px',
        cursor: 'zoom-in',
        width: '260px',
        height: '190px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
    },
    miniaturaImg: { width: '100%', height: '100%', objectFit: 'contain' },

    overlayZoom: {
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        zIndex: 6000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'zoom-out',
        padding: '40px',
        boxSizing: 'border-box'
    },
    immagineZoomata: { maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', cursor: 'default' },
    chiudiZoom: {
        position: 'absolute',
        top: '20px',
        right: '28px',
        border: 'none',
        backgroundColor: 'rgba(255,255,255,0.12)',
        color: '#ffffff',
        width: '38px',
        height: '38px',
        borderRadius: '50%',
        fontSize: '1.1rem',
        cursor: 'pointer'
    }
};