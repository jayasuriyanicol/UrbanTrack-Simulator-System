import React, { useState, useEffect } from 'react';
import { fetchDettagliServizioBus } from '../services/FetchDettagliServizioBus';

export default function BusCardDettagli({ idBus, onClose }) {
  const [dati, setDati] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
useEffect(() => {
    let timer;

    const caricaDati = async (isFirstLoad = false) => {
      if (isFirstLoad) {
        setLoading(true);
      }
    
      try {
        const data = await fetchDettagliServizioBus(idBus);
        setDati(data);
        setError(false);
      } catch (err) {
       
        if (isFirstLoad || !dati) {
          setError(true);
        }
      } finally {
        if (isFirstLoad) {
          setLoading(false);
        }
      }
    };

    if (idBus) {
     
      caricaDati(true);

     // ? Update the BusDetailsCard every 2 second, naturally if we do not close it. 
      timer = setInterval(() => {
        caricaDati(false);
      }, 2000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [idBus]);



  if (loading) return <div style={{ ...styles.card, ...styles.messaggio }}>Recupero dati in tempo reale...</div>;
  if (error) return <div style={{ ...styles.card, ...styles.messaggio, ...styles.errore }}>⚠️ Errore nel caricamento dei dettagli.</div>;
  if (!dati) return null;

  const { infoBus, programmazioneProssimeOre } = dati;
  const { posizione } = infoBus;

  // Funzione dinamica per il colore del badge di stato
  const getBadgeStyle = (stato) => {
    const s = stato?.toLowerCase();
    if (s === 'tragitto') return { background: '#e3f2fd', color: '#0d47a1' };
    if (s === 'capolinea') return { background: '#e8f5e9', color: '#1b5e20' };
    return { background: '#ffebee', color: '#c62828' }; // Fuori servizio o Off
  };

  return (
    <div style={styles.card}>
      {/* HEADER DELLA CARD */}
      <div style={styles.header}>
        <div>
          <h3 style={styles.matricola}>Matricola {infoBus.matricolaBus}</h3>
          <p style={styles.targaModello}>{infoBus.modello} • <strong>{infoBus.targa}</strong></p>
        </div>
        <button onClick={onClose} style={styles.btnClose}>&times;</button>
      </div>
      
      <div>
        {/* STATO IN TEMPO REALE (LOGGER DA C++) */}
        <div style={styles.sectionLive}>
          <div style={styles.statoRow}>
            <span style={{ ...styles.badgeStato, ...getBadgeStyle(posizione?.statoServizio) }}>
              {posizione ? posizione.statoServizio : "NON IN FUNZIONE"}
            </span>
            {posizione && <span style={styles.velocita}>💨 {posizione.velocitaMezzo} km/h</span>}
          </div>

          {posizione ? (
            <div style={styles.infoGps}>
              <p style={styles.p}>📍 <strong>Posizione:</strong> {posizione.latitudine.toFixed(5)}, {posizione.longitudine.toFixed(5)}</p>
              <p style={styles.p}>⏰ <strong>Ultimo Update:</strong> {new Date(posizione.received).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
              <p style={styles.p}>🚏 <strong>ID Fermata:</strong> {posizione.id_fermata ? `ID ${posizione.id_fermata}` : "In movimento fuori fermata"}</p>
            </div>
          ) : (
            <p style={styles.warning}>⚠️ Nessun segnale GPS ricevuto.</p>
          )}
        </div>

        <hr style={styles.divider} />

        {/* PROGRAMMAZIONE PROSSIME 3 ORE */}
        <div>
          <h4 style={styles.titoloSezione}>📅 Programmazione Turni (Prossime 3 ore)</h4>
          {programmazioneProssimeOre.length === 0 ? (
            <p style={styles.noTurni}>Nessun servizio programmato a breve termine per questo mezzo.</p>
          ) : (
            <ul style={styles.listaTurni}>
              {programmazioneProssimeOre.map((turno, index) => (
                <li key={index} style={styles.turnoItem}>
                  <span style={styles.orarioTurno}>
                    {new Date(turno.orarioInizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span>
                    <strong>{turno.codiceLinea}</strong> — {turno.nomeLinea}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// Stile CSS per la Card dei Dettagli del Bus
const styles = {
  card: {
    position: 'absolute',
    top: '80px',
    right: '20px',
    width: '340px',
    backgroundColor: '#ffffff',
    zIndex: 1100, // Sovrascrive la mappa di Leaflet
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    padding: '18px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '15px',
  },
  matricola: { margin: 0, fontSize: '1.3rem', color: '#1a1a1a' },
  targaModello: { margin: '4px 0 0 0', fontSize: '0.85rem', color: '#666' },
  btnClose: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#999' },
  sectionLive: { marginBottom: '10px' },
  statoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  badgeStato: { padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' },
  velocita: { fontSize: '0.9rem', fontWeight: '600', color: '#444' },
  infoGps: { backgroundColor: '#f8f9fa', padding: '10px', borderRadius: '8px', fontSize: '0.88rem' },
  p: { margin: '4px 0', color: '#333' },
  warning: { color: '#d32f2f', fontSize: '0.88rem', margin: 0 },
  divider: { border: 0, borderTop: '1px solid #eee', margin: '15px 0' },
  titoloSezione: { margin: '0 0 10px 0', fontSize: '1rem', color: '#1a1a1a' },
  noTurni: { fontSize: '0.85rem', color: '#777', fontStyle: 'italic', margin: 0 },
  listaTurni: { listStyle: 'none', padding: 0, margin: 0 },
  turnoItem: { display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '0.88rem' },
  orarioTurno: { fontWeight: 'bold', color: '#2e7d32' },
  messaggio: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', fontWeight: '500' },
  errore: { color: '#c62828', backgroundColor: '#ffebee' }
};