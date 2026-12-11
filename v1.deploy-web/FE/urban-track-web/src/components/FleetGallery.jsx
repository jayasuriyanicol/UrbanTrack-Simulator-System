import { useState, useEffect } from 'react';
import { Group, Badge, Button } from '@mantine/core';
import DettaglioMezzo from './DettaglioMezzo';

// *Logos of bus manufacturers
import logoIveco from '../assets/logo-bus/logo-iveco.png';
import logoSolaris from '../assets/logo-bus/logo-solaris.png';
import logoNeoplan from '../assets/logo-bus/logo-neoplan.png';

// *Bus images
import IvecoCrosswayMildHybrid from '../assets/image-bus/iveco-crossway-mild-hybrid.png';
import IvecoCrosswayCursor from '../assets/image-bus/iveco-crossway-cursor.png';
import IvecoCrosswayLECNG from '../assets/image-bus/iveco-crossway-le-cng.png';
import NeoPlanSkyliner from '../assets/image-bus/neoplan-skyliner.png';
import SolarisInterUrbino12 from '../assets/image-bus/solaris-interurbino-12.png';

// *Inside bus images
import lefirst from '../assets/inside-bus/crossway LE/first.jpg';
import lesecond from '../assets/inside-bus/crossway LE/second.jpg';
import mildfirst from '../assets/inside-bus/mild/first.jpg';
import mildsecond from '../assets/inside-bus/mild/second.jpg';
import cursorfirst from '../assets/inside-bus/cursor/first.jpg';
import cursorsecond from '../assets/inside-bus/cursor/second.jpg';
import solarisfirst from '../assets/inside-bus/solaris/first.jpg';
import solarissecond from '../assets/inside-bus/solaris/second.jpg';
import skylinerfirst from '../assets/inside-bus/skyliner/first.jpg';
import skylinersecond from '../assets/inside-bus/skyliner/second.jpg';

const PARCO_MEZZI = [
    {
        id: 1,
        nome: 'Iveco Crossway Mild Hybrid',
        produttore: 'IVECO',
        logoProduttore: logoIveco,
        annoAcquisto: 2024,
        numeroFlotta: 'UT-0472',
        capienza: '82 posti totali (28 seduti + 54 in piedi)',
        descrizione: 'Variante ibrida della gamma Crossway: consumi ridotti e minor impatto ambientale sulle tratte miste.',
        foto: [IvecoCrosswayMildHybrid, mildfirst, mildsecond]
    },
    {
        id: 2,
        nome: 'Iveco Crossway Cursor',
        produttore: 'IVECO',
        logoProduttore: logoIveco,
        annoAcquisto: 2019,
        numeroFlotta: 'UT-0315',
        capienza: '76 posti totali (55 seduti + 21 in piedi)',
        descrizione: 'La spina dorsale delle corse a medio raggio. Affidabile, capiente e collaudato.',
        foto: [IvecoCrosswayCursor, cursorfirst, cursorsecond]
    },
    {
        id: 3,
        nome: 'Iveco Crossway LE CNG',
        produttore: 'IVECO',
        logoProduttore: logoIveco,
        annoAcquisto: 2017,
        numeroFlotta: 'UT-0288',
        capienza: '80 posti totali (45 seduti + 35 in piedi)',
        descrizione: 'Modello Low Entry a metano, ideale per tratte suburbane a ridotto impatto ambientale.',
        foto: [IvecoCrosswayLECNG, lefirst, lesecond]
    },
    {
        id: 4,
        nome: 'NeoPlan Skyliner',
        produttore: 'NEOPLAN',
        logoProduttore: logoNeoplan,
        annoAcquisto: 2016,
        numeroFlotta: 'UT-0102',
        capienza: '83 posti a sedere (due piani)',
        descrizione: 'L\'ammiraglia a due piani impiegata sulle direttrici più cariche. Comfort superiore e grande capienza.',
        foto: [NeoPlanSkyliner, skylinerfirst, skylinersecond]
    },
    {
        id: 5,
        nome: 'Solaris InterUrbino 12',
        produttore: 'SOLARIS',
        logoProduttore: logoSolaris,
        annoAcquisto: 2014,
        numeroFlotta: 'UT-0054',
        capienza: '71 posti totali (51 seduti + 20 in piedi)',
        descrizione: 'Vettura robusta pensata appositamente per il trasporto interurbano e scolastico extraurbano.',
        foto: [SolarisInterUrbino12, solarisfirst, solarissecond]
    }
];

// *Dati tecnici sintetici visualizzati nel catalogo
const DATI_MEZZI = {
    1: { lunghezza: '12,1 m', piani: 'Piano singolo' },
    2: { lunghezza: '12,0 m', piani: 'Piano singolo' },
    3: { lunghezza: '12,0 m', piani: 'Piano singolo' },
    4: { lunghezza: '13,8 m', piani: 'Due piani' },
    5: { lunghezza: '12,0 m', piani: 'Piano singolo' }
};

export default function FleetGallery() {
    const [mezzoSelezionato, setMezzoSelezionato] = useState(null);
    const [indice, setIndice] = useState(0);

    useEffect(() => {
        const azzeraSelezione = () => setMezzoSelezionato(null);
        window.addEventListener('reset-flotta', azzeraSelezione);

        return () => window.removeEventListener('reset-flotta', azzeraSelezione);
    }, []);

    // Frecce da tastiera per scorrere i mezzi
    useEffect(() => {
        if (mezzoSelezionato) return undefined;
        const onKey = (e) => {
            if (e.key === 'ArrowRight') setIndice((i) => (i + 1) % PARCO_MEZZI.length);
            if (e.key === 'ArrowLeft') setIndice((i) => (i - 1 + PARCO_MEZZI.length) % PARCO_MEZZI.length);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mezzoSelezionato]);

    // ?Redirect to the detail page if a vehicle is selected
    if (mezzoSelezionato) {
        return (
            <DettaglioMezzo
                modello={mezzoSelezionato}
                onIndietro={() => setMezzoSelezionato(null)}
            />
        );
    }

    const bus = PARCO_MEZZI[indice];
    const dati = DATI_MEZZI[bus.id];
    const vaiA = (i) => setIndice((i + PARCO_MEZZI.length) % PARCO_MEZZI.length);

    const stileFreccia = (lato) => ({
        position: 'absolute',
        top: '50%',
        [lato]: '24px',
        transform: 'translateY(-50%)',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        border: '1px solid rgba(125,211,252,0.55)',
        background: 'rgba(8,20,40,0.65)',
        backdropFilter: 'blur(6px)',
        color: '#e0f2fe',
        fontSize: '34px',
        lineHeight: '56px',
        cursor: 'pointer',
        zIndex: 3,
        boxShadow: '0 0 24px rgba(56,189,248,0.25)'
    });

    const dato = (etichetta, valore) => (
        <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(125,211,252,0.15)' }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7dd3fc' }}>{etichetta}</div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#f1f5f9', marginTop: '4px' }}>{valore}</div>
        </div>
    );

    // ?Catalogo full-page con fotografia del mezzo selezionato
    return (
        <div style={{
            position: 'relative',
            height: '100%',
            width: '100%',
            overflow: 'hidden',
            background: 'radial-gradient(ellipse at 35% 40%, #1d4e89 0%, #0d2647 45%, #061226 100%)',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) clamp(340px, 30vw, 480px)',
            gridTemplateRows: 'auto minmax(0, 1fr) auto'
        }}>
            {/* Intestazione */}
            <div style={{ gridColumn: '1 / -1', padding: '24px 40px 0' }}>
                <div style={{ color: '#ffffff', fontSize: '30px', fontWeight: 800, letterSpacing: '0.02em' }}>Catalogo Flotta</div>
                <div style={{ color: '#93c5fd', fontSize: '14px', marginTop: '3px' }}>Seleziona un mezzo dalle anteprime oppure usa le frecce per scorrere la flotta.</div>
            </div>

            {/* Foto del mezzo */}
            <div style={{ position: 'relative', minHeight: '360px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 100px' }}>
                <div style={{
                    position: 'absolute', bottom: '16%', width: '72%', height: '22%',
                    borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(56,189,248,0.42), rgba(56,189,248,0))',
                    filter: 'blur(4px)'
                }} />
                <img
                    key={bus.id}
                    src={bus.foto[0]}
                    alt={bus.nome}
                    style={{
                        position: 'relative', zIndex: 1, width: '100%', maxWidth: '900px', maxHeight: '60vh',
                        objectFit: 'contain', filter: 'drop-shadow(0 28px 22px rgba(0,0,0,0.48))'
                    }}
                />
                <button type="button" aria-label="Mezzo precedente" onClick={() => vaiA(indice - 1)} style={stileFreccia('left')}>‹</button>
                <button type="button" aria-label="Mezzo successivo" onClick={() => vaiA(indice + 1)} style={stileFreccia('right')}>›</button>
            </div>

            {/* Pannello dettagli */}
            <div style={{
                gridRow: '2 / 4',
                gridColumn: 2,
                margin: '20px 32px 24px 0',
                padding: '28px',
                borderRadius: '18px',
                background: 'linear-gradient(180deg, rgba(15,39,74,0.85), rgba(6,18,38,0.9))',
                border: '1px solid rgba(125,211,252,0.25)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
                color: '#e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
                overflowY: 'auto'
            }}>
                <Group justify="space-between" wrap="nowrap">
                    <Badge size="lg" variant="filled" color="cyan">Anno {bus.annoAcquisto}</Badge>
                    <span style={{ color: '#7dd3fc', fontWeight: 700 }}>{String(indice + 1).padStart(2, '0')} / {String(PARCO_MEZZI.length).padStart(2, '0')}</span>
                </Group>

                <div style={{ display: 'flex', justifyContent: 'center', minHeight: '92px', alignItems: 'center' }}>
                    <img
                        src={bus.logoProduttore}
                        alt={bus.produttore}
                        style={{
                            width: '100%',
                            maxWidth: bus.produttore === 'NEOPLAN' ? '360px' : '260px',
                            height: bus.produttore === 'NEOPLAN' ? '112px' : '84px',
                            transform: bus.produttore === 'NEOPLAN' ? 'scale(1.12)' : 'none',
                            objectFit: 'contain',
                            filter: 'brightness(0) invert(1) drop-shadow(0 0 1px rgba(255,255,255,0.9))'
                        }}
                    />
                </div>

                <Button color="cyan" size="lg" radius="md" fullWidth onClick={() => setMezzoSelezionato(bus)}>
                    Scopri di più e vedi gli interni
                </Button>

                <div>
                    <div style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', lineHeight: 1.15 }}>{bus.nome}</div>
                    <div style={{ fontSize: '14px', color: '#cbd5e1', marginTop: '10px', lineHeight: 1.55 }}>{bus.descrizione}</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {dato('Flotta n°', bus.numeroFlotta)}
                    {dato('Costruttore', bus.produttore)}
                    {dato('Lunghezza', dati.lunghezza)}
                    {dato('Piani', dati.piani)}
                </div>
                {dato('Capienza', bus.capienza)}
            </div>

            {/* Selettore mezzi */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', padding: '0 24px 20px', overflowX: 'auto' }}>
                {PARCO_MEZZI.map((m, i) => (
                    <button
                        key={m.id}
                        type="button"
                        title={m.nome}
                        onClick={() => vaiA(i)}
                        style={{
                            flex: '0 0 auto',
                            width: '150px',
                            padding: '8px',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            background: i === indice ? 'rgba(56,189,248,0.18)' : 'rgba(255,255,255,0.05)',
                            border: i === indice ? '2px solid #38bdf8' : '1px solid rgba(125,211,252,0.2)',
                            boxShadow: i === indice ? '0 0 20px rgba(56,189,248,0.4)' : 'none',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <img src={m.foto[0]} alt={m.nome} style={{ width: '100%', height: '62px', objectFit: 'contain', display: 'block' }} />
                        <div style={{ color: '#e2e8f0', fontSize: '11px', fontWeight: 600, marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.nome}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}