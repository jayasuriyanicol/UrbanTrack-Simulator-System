import React, { useState, useEffect } from 'react';
import { fetchDettagliServizioBus } from '../services/FetchDettagliServizioBus';

export default function BusCardDettagli({ idBus, onClose }) {
  const [dati, setDati] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
        
        setErrorMessage(err.message || JSON.stringify(err));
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

      timer = setInterval(() => {
        caricaDati(false);
      }, 2000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [idBus]);

  if (loading) return <div style={{ ...styles.card, ...styles.messaggio }}>Recupero dati in tempo reale...</div>;
  
  if (error) {
    return (
      <div style={{ ...styles.card, ...styles.erroreBox }}>
        <h3>⚠️ Errore nel caricamento dei dettagli</h3>
        <p style={{ fontSize: '0.8rem', background: '#fff', padding: '6px', borderRadius: '4px', color: '#000' }}>
          <strong>Dettaglio Tecnico:</strong> {errorMessage || "Errore sconosciuto durante la fetch."}
        </p>
        <button onClick={onClose} style={{ marginTop: '10px', padding: '4px 8px', cursor: 'pointer' }}>Chiudi</button>
      </div>
    );
  }

  if (!dati) return null;

  
  try {
    const infoBus = dati.infoBus || {};
    const programmazioneProssimeOre = dati.programmazioneProssimeOre || [];
    const posizione = infoBus.posizione || null;

    const isFuoriServizio = infoBus.stato === 'FUORI_SERVIZIO' || !posizione;

    const getBadgeStyle = (stato) => {
      const s = stato?.toLowerCase();
      if (s === 'tragitto') return { background: '#e3f2fd', color: '#0d47a1' };
      if (s === 'capolinea') return { background: '#e8f5e9', color: '#1b5e20' };
      return { background: '#fff3e0', color: '#e65100' };
    };

    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <div>
            <h3 style={styles.matricola}>Matricola {infoBus.matricolaBus || 'N/D'}</h3>
            <p style={styles.targaModello}>
              {infoBus.modello || 'Modello Sconosciuto'} • <strong>{infoBus.targa || 'Senza Targa'}</strong>
            </p>
          </div>
          <button onClick={onClose} style={styles.btnClose}>&times;</button>
        </div>
        
        <div>
          <div style={styles.sectionLive}>
            <div style={styles.statoRow}>
              <span style={{ ...styles.badgeStato, ...getBadgeStyle(posizione ? posizione.statoServizio : 'FUORI_SERVIZIO') }}>
                {posizione ? posizione.statoServizio : "FUORI SERVIZIO"}
              </span>
             {posizione && posizione.velocitaMezzo !== null && posizione.velocitaMezzo !== undefined && (
              <span style={styles.velocita}>💨 {posizione.velocitaMezzo} km/h</span>
            )}
            </div>

            {isFuoriServizio ? (
              <div style={styles.warningBox}>
                <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                <div>
                  <strong>Mezzo FUORI SERVIZIO</strong>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#b78103' }}>
                    I dati in tempo reale <b>NON DISPONIBILI</b>, riprovare più tardi o consultare prossime partenze nella zona sottostante.
                  </p>
                </div>
              </div>
            ) : (
              <div style={styles.infoGps}>
                <p style={styles.p}>📍 <strong>Posizione:</strong> {posizione?.latitudine ? posizione.latitudine.toFixed(5) : '0.0'}, {posizione?.longitudine ? posizione.longitudine.toFixed(5) : '0.0'}</p>
                <p style={styles.p}>⏰ <strong>Ultimo Update:</strong> {posizione?.received ? new Date(posizione.received).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'N/D'}</p>
                <p style={styles.p}>🚏 <strong>ID Fermata:</strong> {posizione?.id_fermata ? `ID ${posizione.id_fermata}` : "In movimento fuori fermata"}</p>
              </div>
            )}
          </div>

          <hr style={styles.divider} />

          <div>
            <h4 style={styles.titoloSezione}>📅 Programmazione Turni (Prossime 3 ore)</h4>
            {programmazioneProssimeOre.length === 0 ? (
              <p style={styles.noTurni}>Nessun servizio programmato a breve termine per questo mezzo.</p>
            ) : (
              <ul style={styles.listaTurni}>
                {programmazioneProssimeOre.map((turno, index) => (
                  <li key={index} style={styles.turnoItem}>
                    <span style={styles.orarioTurno}>
                      {turno.orarioInizio ? new Date(turno.orarioInizio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/D'}
                    </span>
                    <span>
                      <strong>{turno.codiceLinea || 'Linea'}</strong> — {turno.nomeLinea || 'Direzione'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  } catch (renderError) {
    console.error("CRASH AVVENUTO DURANTE IL RENDER JSX:", renderError);
    return (
      <div style={{ ...styles.card, ...styles.erroreBox }}>
        <h3>💥 Crash di Rendering React</h3>
        <p style={{ fontSize: '0.8rem', backgroundColor: '#fff', padding: '6px', color: '#d32f2f' }}>
          {renderError.message}
        </p>
      </div>
    );
  }
}

const styles = {
  card: {
    position: 'absolute',
    top: '80px',
    right: '20px',
    width: '340px',
    backgroundColor: '#ffffff',
    zIndex: 1100,
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    padding: '18px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' },
  matricola: { margin: 0, fontSize: '1.3rem', color: '#1a1a1a' },
  targaModello: { margin: '4px 0 0 0', fontSize: '0.85rem', color: '#666' },
  btnClose: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#999' },
  sectionLive: { marginBottom: '10px' },
  statoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  badgeStato: { padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase' },
  velocita: { fontSize: '0.9rem', fontWeight: '600', color: '#444' },
  infoGps: { backgroundColor: '#f8f9fa', padding: '10px', borderRadius: '8px', fontSize: '0.88rem' },
  warningBox: { 
    backgroundColor: '#fffde7', 
    borderLeft: '4px solid #fbc02d', 
    color: '#f57f17', 
    padding: '10px 12px', 
    borderRadius: '4px', 
    fontSize: '0.85rem',
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-start',
    lineHeight: '1.4'
  },
  divider: { border: 0, borderTop: '1px solid #eee', margin: '15px 0' },
  titoloSezione: { margin: '0 0 10px 0', fontSize: '1rem', color: '#1a1a1a' },
  noTurni: { fontSize: '0.85rem', color: '#777', fontStyle: 'italic', margin: 0 },
  listaTurni: { listStyle: 'none', padding: 0, margin: 0 },
  turnoItem: { display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #f0f0f0', fontSize: '0.88rem' },
  orarioTurno: { fontWeight: 'bold', color: '#2e7d32' },
  messaggio: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', fontWeight: '500' },
  erroreBox: { color: '#c62828', backgroundColor: '#ffebee', border: '2px solid #c62828', borderRadius: '12px', padding: '15px' }
};