import { useCallback, useEffect, useState } from 'react';

const ETICHETTE_FOTO = ['Vista esterna', 'Interno — vista 1', 'Interno — vista 2', 'Interno — vista 3'];
const SLIDE_WIDTH = 760;
const SLIDE_GAP = 28;

export default function DettaglioMezzo({ modello, onIndietro }) {
    const [immagineZoom, setImmagineZoom] = useState(null);

    // ? The initial active slide is 1 (the first interior photo) if there are multiple photos, otherwise 0 (the only photo).
    // * This is to avoid showing the exterior photo first when there are interior photos available.
    const indicePartenza = (modello?.foto?.length ?? 0) > 1 ? 1 : 0;

    const [attivo, setAttivo] = useState(indicePartenza);

    const vaiA = useCallback((i) => {
        const ultimoIndice = Math.max(0, (modello?.foto?.length ?? 1) - 1);
        setAttivo(Math.max(0, Math.min(i, ultimoIndice)));
    }, [modello]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (immagineZoom) {
                if (e.key === 'Escape') setImmagineZoom(null);
                return;
            }
            if (e.key === 'ArrowRight') vaiA(Math.min(attivo + 1, (modello?.foto.length || 1) - 1));
            if (e.key === 'ArrowLeft') vaiA(Math.max(attivo - 1, 0));
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
        
    }, [attivo, immagineZoom, modello, vaiA]);

    if (!modello) return null;

    const scorriGalleria = () => {
        document.getElementById('utrack-galleria-mezzo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // ? Calculate the offset for the track to center the active slide in the viewport.
    const offsetTrack = `-${SLIDE_WIDTH / 2 + attivo * (SLIDE_WIDTH + SLIDE_GAP)}px`;

    return (
        <div style={styles.pagina}>
            <style>{`
                @keyframes utrack-fade-up {
                    from { opacity: 0; transform: translateY(18px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes utrack-bounce {
                    0%, 100% { transform: translateY(0); }
                    50%      { transform: translateY(6px); }
                }
            `}</style>

            {/* Initial hero section */}
            <div style={styles.hero}>
                <div style={styles.heroPattern} />

                <button style={styles.bottoneIndietro} onClick={onIndietro}>
                    ‹ Parco mezzi
                </button>

                <div style={styles.heroGrid}>
                    <div style={styles.heroTesto}>
                        {modello.logoProduttore ? (
                            <img
                                src={modello.logoProduttore}
                                alt={modello.produttore}
                                style={{
                                    ...styles.logoProduttoreImg,
                                    maxWidth: modello.produttore === 'NEOPLAN' ? '360px' : '260px',
                                    height: modello.produttore === 'NEOPLAN' ? '112px' : '84px',
                                    transform: modello.produttore === 'NEOPLAN' ? 'scale(1.12)' : 'none',
                                    animationDelay: '0.05s'
                                }}
                                loading="eager"
                                decoding="async"
                            />
                        ) : (
                            <div style={{ ...styles.logoProduttoreFallback, animationDelay: '0.05s' }}>
                                {modello.produttore}
                            </div>
                        )}

                        <h1 style={{ ...styles.nomeModello, animationDelay: '0.12s' }}>{modello.nome}</h1>

                        <div style={{ ...styles.chipRow, animationDelay: '0.2s' }}>
                            <span style={styles.chip}>Flotta n° {modello.numeroFlotta}</span>
                            <span style={styles.chip}>{modello.capienza}</span>
                            {modello.annoAcquisto && <span style={styles.chip}>In flotta dal {modello.annoAcquisto}</span>}
                        </div>

                        <p style={{ ...styles.descrizione, animationDelay: '0.28s' }}>{modello.descrizione}</p>

                        <button style={styles.scrollCue} onClick={scorriGalleria}>
                            Galleria foto <span style={styles.scrollCueFreccia}>⌄</span>
                        </button>
                    </div>

                    <img
                        src={modello.foto[0]}
                        alt={modello.nome}
                        style={styles.heroBusImg}
                        loading="eager"
                        decoding="async"
                    />
                </div>
            </div>

            {/* Image gallery */}
            <div id="utrack-galleria-mezzo" style={styles.sezioneGalleria}>
                <div style={styles.galleriaHeader}>
                    <div>
                        <h2 style={styles.titoloGalleria}>Galleria</h2>
                        <p style={styles.sottotitoloGalleria}>Usa le frecce, i pallini o i tasti ← →</p>
                    </div>
                    <div style={styles.frecceNav}>
                        <button
                            style={{ ...styles.frecciaNavBtn, opacity: attivo === 0 ? 0.35 : 1 }}
                            onClick={() => vaiA(attivo - 1)}
                            disabled={attivo === 0}
                            aria-label="Foto precedente"
                        >
                            ‹
                        </button>
                        <button
                            style={{ ...styles.frecciaNavBtn, opacity: attivo === modello.foto.length - 1 ? 0.35 : 1 }}
                            onClick={() => vaiA(attivo + 1)}
                            disabled={attivo === modello.foto.length - 1}
                            aria-label="Foto successiva"
                        >
                            ›
                        </button>
                    </div>
                </div>

                <div style={styles.viewport}>
                    <div style={{ ...styles.track, transform: `translateX(${offsetTrack})` }}>
                        {modello.foto.map((src, i) => (
                            <div
                                key={i}
                                style={{
                                    ...styles.slide,
                                    transform: i === attivo ? 'scale(1)' : 'scale(0.86)',
                                    opacity: i === attivo ? 1 : 0.45,
                                    filter: i === attivo ? 'blur(0px)' : 'blur(2px)',
                                    boxShadow: i === attivo ? '0 20px 40px rgba(0,0,0,0.3)' : 'none'
                                }}
                                onClick={() => (i === attivo ? setImmagineZoom(src) : vaiA(i))}
                            >
                                <img
                                    src={src}
                                    alt={`${modello.nome} - foto ${i + 1}`}
                                    style={styles.slideImg}
                                    loading={Math.abs(i - attivo) <= 1 ? 'eager' : 'lazy'}
                                    decoding="async"
                                />
                                <div style={styles.slideScrim} />
                                <div style={styles.slideCaption}>
                                    <span style={styles.slideNumero}>{String(i + 1).padStart(2, '0')}</span>
                                    <span>{ETICHETTE_FOTO[i] || `Foto ${i + 1}`}</span>
                                </div>
                                {i === attivo && <span style={styles.slideZoomHint}>🔍 Clicca per ingrandire</span>}
                            </div>
                        ))}
                    </div>
                </div>

                <div style={styles.dotsRow}>
                    {modello.foto.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => vaiA(i)}
                            aria-label={`Vai alla foto ${i + 1}`}
                            style={{
                                ...styles.dot,
                                width: i === attivo ? '22px' : '7px',
                                backgroundColor: i === attivo ? '#0a5aa8' : '#cbd5e1'
                            }}
                        />
                    ))}
                </div>
            </div>

            {immagineZoom && (
                <div style={styles.overlayZoom} onClick={() => setImmagineZoom(null)}>
                    <button style={styles.chiudiZoom} onClick={() => setImmagineZoom(null)} aria-label="Chiudi">✕</button>
                    <span style={styles.contatoreZoom}>{attivo + 1} / {modello.foto.length}</span>
                    <img
                        src={immagineZoom}
                        alt={modello.nome}
                        style={styles.immagineZoomata}
                        onClick={(e) => e.stopPropagation()}
                        decoding="async"
                    />
                </div>
            )}
        </div>
    );
}

const styles = {
    pagina: { height: '100%', overflowY: 'auto', backgroundColor: '#f8fafc' },

    // *Hero section
    hero: {
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #003366 0%, #0a5aa8 100%)',
        borderRadius: '0 0 60px 0',
        padding: '70px 60px 56px 60px',
        minHeight: '420px'
    },
    heroPattern: {
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2px)',
        backgroundSize: '26px 26px',
        pointerEvents: 'none'
    },
    bottoneIndietro: {
        position: 'relative',
        zIndex: 2,
        border: '1px solid rgba(255,255,255,0.3)',
        backgroundColor: 'rgba(255,255,255,0.08)',
        color: '#ffffff',
        fontWeight: '700',
        fontSize: '0.85rem',
        minWidth: '140px',
        minHeight: '44px',
        padding: '0 18px',
        borderRadius: '999px',
        cursor: 'pointer',
        marginBottom: '28px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    heroGrid: {
        position: 'relative',
        zIndex: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '30px',
        flexWrap: 'wrap'
    },
    heroTesto: { maxWidth: '520px', flex: '1 1 380px' },
    logoProduttoreImg: {
        width: '100%',
        maxWidth: '260px',
        height: '84px',
        objectFit: 'contain',
        marginBottom: '18px',
        filter: 'brightness(0) invert(1) drop-shadow(0 0 1px rgba(255,255,255,0.9))',
        opacity: 1,
        animation: 'utrack-fade-up 0.6s ease both'
    },
    logoProduttoreFallback: {
        display: 'inline-block',
        border: '1.5px solid rgba(255,255,255,0.6)',
        color: '#ffffff',
        fontWeight: '800',
        fontSize: '0.8rem',
        letterSpacing: '2px',
        padding: '6px 16px',
        borderRadius: '8px',
        marginBottom: '18px',
        animation: 'utrack-fade-up 0.6s ease both'
    },
    nomeModello: {
        margin: '0 0 16px 0',
        fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)',
        lineHeight: 1.1,
        color: '#ffffff',
        fontWeight: '800',
        animation: 'utrack-fade-up 0.6s ease both'
    },
    chipRow: {
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        marginBottom: '18px',
        animation: 'utrack-fade-up 0.6s ease both'
    },
    chip: {
        backgroundColor: 'rgba(255,255,255,0.14)',
        border: '1px solid rgba(255,255,255,0.25)',
        color: '#ffffff',
        fontWeight: '600',
        fontSize: '0.82rem',
        padding: '7px 14px',
        borderRadius: '999px'
    },
    descrizione: {
        margin: '0 0 24px 0',
        fontSize: '0.98rem',
        lineHeight: 1.6,
        color: 'rgba(255,255,255,0.85)',
        animation: 'utrack-fade-up 0.6s ease both'
    },
    scrollCue: {
        border: '1px solid rgba(255,255,255,0.3)',
        background: 'rgba(255,255,255,0.08)',
        color: '#ffffff',
        fontSize: '0.85rem',
        fontWeight: '700',
        cursor: 'pointer',
        minWidth: '140px',
        minHeight: '44px',
        padding: '0 18px',
        borderRadius: '999px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px'
    },
    scrollCueFreccia: { fontSize: '1.1rem', animation: 'utrack-bounce 1.6s ease-in-out infinite' },
    heroBusImg: {
        flex: '1 1 320px',
        maxWidth: '46vw',
        width: '100%',
        maxHeight: '320px',
        objectFit: 'contain',
        filter: 'drop-shadow(0 20px 24px rgba(0,0,0,0.35))'
    },

    // *Images gallery section
    sezioneGalleria: { padding: '52px 60px 70px 60px' },
    galleriaHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: '26px'
    },
    titoloGalleria: { margin: 0, fontSize: '1.4rem', color: '#003366', fontWeight: '800' },
    sottotitoloGalleria: { margin: '6px 0 0 0', fontSize: '0.85rem', color: '#64748b' },
    frecceNav: { display: 'flex', gap: '8px' },
    frecciaNavBtn: {
        width: '38px',
        height: '38px',
        borderRadius: '50%',
        border: '1px solid #e2e8f0',
        backgroundColor: '#ffffff',
        color: '#003366',
        fontSize: '1.2rem',
        cursor: 'pointer'
    },

    // *Viewport and track for the peek carousel
    viewport: {
        position: 'relative',
        width: '100%',
        maxWidth: '1320px',
        margin: '0 auto',
        height: '500px',
        overflow: 'hidden'
    },
    track: {
        position: 'absolute',
        top: 0,
        left: '50%',
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        gap: `${SLIDE_GAP}px`,
        transition: 'transform 0.45s ease',
        willChange: 'transform'
    },
    slide: {
        position: 'relative',
        flex: '0 0 auto',
        width: `${SLIDE_WIDTH}px`,
        height: '460px',
        borderRadius: '20px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.45s ease, opacity 0.45s ease, box-shadow 0.45s ease, filter 0.45s ease',
        willChange: 'transform, opacity, filter'
    },
    slideImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
    slideScrim: {
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, transparent 55%, rgba(6,10,20,0.85) 100%)'
    },
    slideCaption: {
        position: 'absolute',
        left: '20px',
        bottom: '18px',
        display: 'flex',
        alignItems: 'baseline',
        gap: '10px',
        color: '#ffffff',
        fontWeight: '700',
        fontSize: '0.95rem'
    },
    slideNumero: { fontSize: '0.8rem', fontWeight: '800', color: '#7dd3fc', letterSpacing: '1px' },
    slideZoomHint: {
        position: 'absolute',
        top: '16px',
        right: '16px',
        backgroundColor: 'rgba(15,23,42,0.7)',
        color: '#ffffff',
        fontSize: '0.72rem',
        fontWeight: '600',
        padding: '6px 12px',
        borderRadius: '999px'
    },

    dotsRow: { display: 'flex', justifyContent: 'center', gap: '7px', marginTop: '26px' },
    dot: { height: '7px', borderRadius: '999px', border: 'none', cursor: 'pointer', transition: 'width 0.3s ease' },

    // *Overlay for zoomed image
    overlayZoom: {
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(6, 10, 20, 0.96)',
        zIndex: 6000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'zoom-out',
        padding: '40px',
        boxSizing: 'border-box'
    },
    immagineZoomata: { maxWidth: '90vw', maxHeight: '85vh', objectFit: 'contain', cursor: 'default', borderRadius: '8px' },
    contatoreZoom: {
        position: 'absolute',
        top: '24px',
        left: '28px',
        color: 'rgba(255,255,255,0.8)',
        fontSize: '0.85rem',
        fontWeight: '700'
    },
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