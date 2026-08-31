import React from 'react';

import crosswayCursorImg from '../assets/image-bus/Iveco Crossway Cursor.png';
import skylinerImg from '../assets/image-bus/NeoPlan Skyliner.png';
import interurbinoImg from '../assets/image-bus/Solaris InterUrbino 12.png';
import crosswayCngImg from '../assets/image-bus/Iveco Crossway LE.png';
import mildHybridImg from '../assets/image-bus/Iveco Crossway Mild Hybrid.png';

// ? Stesso set di modelli usato in useBusDettagli.js, qui mostrato come "catalogo" del parco mezzi
const MODELLI_FLOTTA = [
    {
        nome: 'Iveco Crossway LE CNG',
        immagine: crosswayCngImg,
        descrizione: 'Alimentato a metano (CNG), pensato per il servizio urbano ed extraurbano con basse emissioni.'
    },
    {
        nome: 'Iveco Crossway Mild Hybrid',
        immagine: mildHybridImg,
        descrizione: 'Variante ibrida della gamma Crossway: consumi ridotti e minor impatto ambientale sulle tratte miste.'
    },
    {
        nome: 'Iveco Crossway Cursor',
        immagine: crosswayCursorImg,
        descrizione: 'Versione diesel Euro 6, robusta e affidabile per le tratte extraurbane più lunghe.'
    },
    {
        nome: 'Solaris InterUrbino 12',
        immagine: interurbinoImg,
        descrizione: 'Bus interurbano da 12 metri del costruttore polacco Solaris, dedicato ai collegamenti tra comuni.'
    },
    {
        nome: 'NeoPlan Skyliner',
        immagine: skylinerImg,
        descrizione: 'Autobus a due piani ad alta capienza, impiegato sulle linee a maggiore affluenza.'
    }
];

export default function FleetGallery() {
    return (
        <div style={styles.container}>
            <div style={styles.headerBlock}>
                <h2 style={styles.titolo}>Parco Mezzi</h2>
                <p style={styles.sottoTitolo}>I modelli di autobus attualmente in circolazione nella flotta UrbanTrack</p>
            </div>

            <div style={styles.grid}>
                {MODELLI_FLOTTA.map((modello) => (
                    <div key={modello.nome} style={styles.card}>
                        <div style={styles.imgWrapper}>
                            <img src={modello.immagine} alt={modello.nome} style={styles.img} />
                        </div>
                        <h3 style={styles.nomeModello}>{modello.nome}</h3>
                        <p style={styles.descrizione}>{modello.descrizione}</p>
                    </div>
                ))}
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
    sottoTitolo: { margin: '6px 0 0 0', fontSize: '0.9rem', color: '#64748b' },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '20px'
    },
    card: {
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '18px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease'
    },
    imgWrapper: {
        width: '100%',
        height: '120px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '12px'
    },
    img: { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' },
    nomeModello: { margin: '0 0 6px 0', fontSize: '1rem', color: '#1e293b', fontWeight: '600' },
    descrizione: { margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: 1.4 }
};