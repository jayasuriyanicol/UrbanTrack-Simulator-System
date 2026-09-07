import React, { useState, useEffect } from 'react';
import { Title, Text, Card, Image, Group, Badge } from '@mantine/core';
import DettaglioMezzo from './DettaglioMezzo';

// Importazione dei loghi e delle immagini
import logoIveco from '../assets/logo-bus/logo-iveco.png';
import logoSolaris from '../assets/logo-bus/logo-solaris.png';
import logoNeoplan from '../assets/logo-bus/logo-neoplan.png';
import logoNavy from '../assets/logo-bus/urbantrack-logo-navy.png';
import busCopertina from '../assets/image-bus/copertina.png';
import IvecoCrosswayMildHybrid from '../assets/image-bus/iveco-crossway-mild-hybrid.png';
import IvecoCrosswayCursor from '../assets/image-bus/iveco-crossway-cursor.png';
import IvecoCrosswayLECNG from '../assets/image-bus/iveco-crossway-le-cng.png';
import NeoPlanSkyliner from '../assets/image-bus/neoplan-skyliner.png';
import SolarisInterUrbino12 from '../assets/image-bus/solaris-interurbino-12.png';
import lefirst from '../assets/inside-bus/crossway LE/first.png';
import lesecond from '../assets/inside-bus/crossway LE/second.png';
import mildfirst from '../assets/inside-bus/mild/first.png';
import mildsecond from '../assets/inside-bus/mild/second.png';
import cursorfirst from '../assets/inside-bus/cursor/first.png';
import cursorsecond from '../assets/inside-bus/cursor/second.png';
import solarisfirst from '../assets/inside-bus/solaris/first.png';
import solarissecond from '../assets/inside-bus/solaris/second.png';
import skylinerfirst from '../assets/inside-bus/skyliner/first.png';
import skylinersecond from '../assets/inside-bus/skyliner/second.png';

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

export default function FleetGallery() {
    const [mezzoSelezionato, setMezzoSelezionato] = useState(null);

    
    useEffect(() => {
        const azzeraSelezione = () => setMezzoSelezionato(null);
        window.addEventListener('reset-flotta', azzeraSelezione);
        
        return () => window.removeEventListener('reset-flotta', azzeraSelezione);
    }, []);

    // ? Redirect to the detail page if a vehicle is selected
    if (mezzoSelezionato) {
        return (
            <DettaglioMezzo 
                modello={mezzoSelezionato} 
                onIndietro={() => setMezzoSelezionato(null)} 
            />
        );
    }

    // ? Redirect to the catalog page if no vehicle is selected
    return (
        <div style={{ 
            height: '100%',               
            overflowY: 'auto', 
            padding: '40px 60px', 
            backgroundColor: '#f8fafc', 
            boxSizing: 'border-box'       
        }}>
            <Title order={1} style={{ color: '#003366', marginBottom: '8px' }}>Catalogo Flotta</Title>
            <Text c="dimmed" mb="xl">Consulta i modelli attualmente in servizio, dal più recente al più storico.</Text>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '40px' }}>
                {PARCO_MEZZI.map((bus) => (
                    <Card 
                        key={bus.id} 
                        shadow="sm" 
                        padding="lg" 
                        radius="md" 
                        withBorder 
                        onClick={() => setMezzoSelezionato(bus)}
                        style={{ 
                            display: 'flex', 
                            flexDirection: 'row', 
                            alignItems: 'center', 
                            gap: '24px',
                            cursor: 'pointer',
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'none';
                            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                        }}
                    >
                        <div style={{ width: '220px', flexShrink: 0, backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '10px', display: 'flex', justifyContent: 'center' }}>
                            <Image 
                                src={bus.foto[0]} 
                                alt={bus.nome} 
                                fallbackSrc={logoNavy}
                                style={{ height: '120px', width: 'auto', objectFit: 'contain' }}
                            />
                        </div>
                        
                        <div style={{ flexGrow: 1 }}>
                            <Group justify="space-between" mb="xs">
                                <Title order={3} style={{ color: '#1e293b' }}>{bus.nome}</Title>
                                <Badge size="lg" color="#003366" variant="light">Anno {bus.annoAcquisto}</Badge>
                            </Group>
                            
                            <Text size="sm" c="dimmed" mb="md" lineClamp={2}>
                                {bus.descrizione}
                            </Text>

                            <Group gap="xl" align="center">
                                <img src={bus.logoProduttore} alt={bus.produttore} style={{ height: '40px', objectFit: 'contain' }} />
                                <Badge variant="dot" color="gray" size="md">Flotta n° {bus.numeroFlotta}</Badge>
                            </Group>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}