import { useState } from 'react';
import { Modal } from '@mantine/core';
import { useBusDettagli } from '../hooks/useBusDettagli';

// *Bus card ICON
import crowdIcon from '../assets/card-bus/crowd.png';
import handicapIcon from '../assets/card-bus/handicap.png';
import timeIcon from '../assets/card-bus/time.png';
import speedIcon from '../assets/card-bus/speed.png';
import nowStopIcon from '../assets/card-bus/now-stop.png';
import nextStopIcon from '../assets/card-bus/next-stop.png';
import statusCrowdIcon from '../assets/card-bus/status-crowd.png';
import warningIcon from '../assets/card-bus/warning.png'; // Agganciata icona warning asset

function formattaOrarioServizio(dataOra) {
  if (!dataOra) return null;
  const valore = String(dataOra);
  const oraIso = valore.match(/T(\d{2}:\d{2})/);
  if (oraIso) return oraIso[1];

  const data = new Date(dataOra);
  return Number.isNaN(data.getTime())
    ? null
    : data.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formattaFasciaServizio(turno) {
  const inizio = formattaOrarioServizio(turno.oraInizio);
  const fine = formattaOrarioServizio(turno.oraFine);
  return inizio && fine ? `${inizio} – ${fine}` : 'Orario non disponibile';
}

export default function BusCardDettagli({ idBus, onClose }) {
  const { loading, error, datiElaborati } = useBusDettagli(idBus);
  const [turniAperti, setTurniAperti] = useState(false);

  if (loading) return <div style={{ ...styles.card, ...styles.messaggio }}>Recupero dati in tempo reale...</div>;
  if (error) return <div style={{ ...styles.card, ...styles.messaggio, ...styles.erroreBox }}>⚠️ ATTENZIONE ! Errore nel caricamento di UrbanTrack !</div>;
  if (!datiElaborati) return null;

  const {
    infoBus,
    posizione,
    programmazioneProssimeOre,
    isStatoAttivo,
    isInMovimento,
    gpsDisponibile,
    fotoBus,
    capienzaMax,
    haPedanaDisabili,
    haTratta,
    codiceLinea,
    turnoAttuale,
    nomeFermataCorrente,
    prossimaFermataCorrente,
    coloreIconaCrowd
  } = datiElaborati;

  const nomeTratta = turnoAttuale?.nomeLinea || 'Tratta non disponibile';

  return (
    <div className="urbantrack-bus-card" style={styles.card}>
      {/* ANIMAZIONI CSS OTTIMIZZATE */}
      <style>
        {`
          @keyframes marciaBlink {
            0% { opacity: 1; transform: scale(1.05); }
            50% { opacity: 0.4; transform: scale(0.95); }
            100% { opacity: 1; transform: scale(1.05); }
          }
          @keyframes fermoBlink {
            0% { opacity: 0.7; }
            50% { opacity: 0.3; }
            100% { opacity: 0.7; }
          }
          .status-crowd-moving {
            animation: marciaBlink 1.2s infinite ease-in-out;
          }
          .status-crowd-idle {
            animation: fermoBlink 2s infinite ease-in-out;
          }
          .urbantrack-bus-card {
            width: clamp(300px, 28vw, 360px);
            max-height: calc(100dvh - 136px);
            overflow-y: auto;
            overflow-x: visible;
            scrollbar-width: thin;
            scrollbar-color: #b8c2ce transparent;
          }
          .urbantrack-bus-card::-webkit-scrollbar { width: 6px; }
          .urbantrack-bus-card::-webkit-scrollbar-thumb {
            background: #b8c2ce;
            border-radius: 6px;
          }
          @media (max-width: 900px) {
            .urbantrack-bus-card {
              width: min(330px, calc(100vw - 24px));
              right: 12px;
            }
          }
          @media (max-height: 700px) {
            .urbantrack-bus-card {
              max-height: calc(100dvh - 92px);
            }
          }
          @media (max-width: 560px) {
            .urbantrack-bus-card {
              width: calc(100vw - 24px);
              left: 12px;
              right: 12px;
              max-height: calc(100dvh - 96px);
            }
          }
        `}
      </style>

      <button onClick={onClose} style={styles.btnClose}>&times;</button>

      {/* Vehicle photo section */}
      <div style={styles.wrapperFluttuante}>
        <div style={styles.containerImmagine}>
          <img src={fotoBus} alt={infoBus.modello} style={styles.fotoBusMezzo} />
          <div style={styles.watermarkBrand}>UrbanTrack</div>
        </div>
      </div>

      {/* Vehicle registry data */}
      <div style={styles.infoMezzoContainer}>
        <h2 style={styles.matricolaTitolo}>
          {infoBus.matricolaBus || '7045'} / <span style={styles.targaEvidenziata}>{infoBus.targa || 'GJ214BH'}</span>
        </h2>
        <p style={styles.modelloTesto}>{infoBus.modello || 'Iveco Crossway'}</p>
        
        {isStatoAttivo && haTratta && (
          <div style={styles.trattaBox}>
            <span style={styles.badgeCodiceLinea}>
              {codiceLinea}
            </span>
            <span style={styles.testoTratta}>{nomeTratta}</span>
          </div>
        )}
      </div>

      {/* Technical and accessibility features */}
      <div style={styles.caratteristicheContainer}>
        <div style={styles.infoPillolaTech}>
           <img src={crowdIcon} alt="Capienza" style={styles.iconaPillola} />
           <span style={{ fontWeight: '600' }}>{capienzaMax} Posti</span>
        </div>

        <div style={{
          ...styles.infoPillolaTech,
          backgroundColor: haPedanaDisabili ? '#e8f5e9' : '#ffebee',
          color: haPedanaDisabili ? '#2e7d32' : '#c62828'
        }}>
          <img src={handicapIcon} alt="Accessibilità" style={styles.iconaPillola} />
          <span style={{ fontWeight: '600' }}>{haPedanaDisabili ? "Accesso Disabili" : "No pedana"}</span>
        </div>

        {/* AFFOLAMENTO STATUS */}
        <div
          className={isInMovimento ? "status-crowd-moving" : "status-crowd-idle"}
          aria-label={isInMovimento ? "Affollamento durante il tragitto" : "Mezzo fermo"}
          title={isInMovimento ? "Indicatore affollamento attivo durante il tragitto" : "Mezzo fermo"}
          style={{
            ...styles.infoPillolaTech,
            width: '42px',
            justifyContent: 'center',
            backgroundColor: isInMovimento ? coloreIconaCrowd : '#e5e5ea',
            border: isInMovimento ? `2px solid ${coloreIconaCrowd}` : '2px solid #8e8e93',
            padding: '5px',
            boxShadow: isInMovimento ? `0 0 8px ${coloreIconaCrowd}80` : 'none',
            transition: 'all 0.3s ease-in-out'
          }}
        >
          <img
            src={statusCrowdIcon}
            alt=""
            style={{
              width: '18px',
              height: '18px',
              objectFit: 'contain',
              filter: isInMovimento ? 'brightness(0) invert(1)' : 'brightness(0) opacity(0.6)',
              transition: 'all 0.3s ease-in-out'
            }}
          />
        </div>
      </div>

      {/* Bus status information */}
      <div style={styles.badgeRow}>
        <span style={{ 
          ...styles.badgeStato, 
          backgroundColor: isStatoAttivo ? '#e8f5e9' : '#fff3e0', 
          color: isStatoAttivo ? '#2e7d32' : '#e65100' 
        }}>
          {posizione ? posizione.statoServizio : "FUORI_SERVIZIO"}
        </span>
      </div>

      {/* Default out-of-service message */}
      <div style={styles.sezioneDinamica}>
        {!isStatoAttivo ? (
          <div style={styles.warningBox}>
            <img 
              src={warningIcon} 
              alt="Attenzione" 
              style={{ width: '24px', height: '24px', objectFit: 'contain', flexShrink: 0 }} 
            />
            <div>
              <strong style={{ color: '#b78103' }}>Bus Fuori Servizio</strong>
              <p style={{ margin: '3px 0 0 0', fontSize: '0.82rem', color: '#b78103', lineHeight: '1.3' }}>
                Il mezzo attualmente non sta trasmettendo dati in tempo reale.
              </p>
            </div>
          </div>
        ) : (
          <div style={styles.infoGpsGrid}>
            <div style={styles.gpsItem}>
              <img src={speedIcon} alt="Velocità" style={styles.iconaTelemetria} />
              <strong>Velocità:</strong> {posizione?.velocitaMezzo ?? 0} km/h
            </div>
            <div style={styles.gpsItem}>
              <strong>Aggiornato:</strong> {posizione?.received ? new Date(posizione.received).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/D'}
            </div>
            {!gpsDisponibile && (
              <div style={styles.avvisoGps}>
                Segnale GPS non aggiornato: fermata e posizione potrebbero non essere attuali.
              </div>
            )}
            
            <div style={styles.fermataRowContainer}>
              <img src={nowStopIcon} alt="Stop attuale" style={styles.iconaPercorso} />
              <div style={styles.gpsItemFermata}>
                <span style={styles.etichettaFermata}>Fermata Corrente:</span>
                <span style={styles.nomeFermataTesto}>{nomeFermataCorrente}</span>
              </div>
            </div>

            <div style={{ ...styles.fermataRowContainer, borderTop: 'none', paddingTop: 0 }}>
              <img src={nextStopIcon} alt="Prossimo stop" style={styles.iconaPercorso} />
              <div style={styles.gpsItemFermata}>
                <span style={styles.etichettaFermata}>Prossima Fermata:</span>
                <span style={{ ...styles.nomeFermataTesto, color: '#007aff' }}>{prossimaFermataCorrente}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <hr style={styles.divider} />

      <button type="button" onClick={() => setTurniAperti(true)} style={styles.apriTurni}>
        <img src={timeIcon} alt="" style={styles.iconaTurniTitle} />
        <span>Visualizza turni</span>
        <span style={styles.conteggioTurni}>{programmazioneProssimeOre.length}</span>
      </button>

      <Modal
        opened={turniAperti}
        onClose={() => setTurniAperti(false)}
        centered
        zIndex={10000}
        size="sm"
        radius="lg"
        overlayProps={{ backgroundOpacity: 0.45, blur: 3, zIndex: 10000 }}
        title={
          <div style={styles.modalTitolo}>
            <img src={timeIcon} alt="" style={styles.iconaTurniTitle} />
            <div>
              <h2 style={styles.modalHeading}>Programmazione turni</h2>
              <p style={styles.sottoTestoOre}>Pianificazione nelle prossime 3 ore di servizio</p>
            </div>
          </div>
        }
        styles={{
          content: { borderRadius: '20px', padding: '8px' },
          header: { padding: '18px 18px 10px' },
          body: { padding: '8px 18px 20px' },
          title: { width: '100%' }
        }}
      >
        {programmazioneProssimeOre.length === 0 ? (
          <div style={styles.emptyTurni}>
            <span style={styles.emptyIcon} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <p style={styles.noTurni}>Nessun servizio programmato a breve termine per questo mezzo.</p>
          </div>
        ) : (
          <div style={styles.timelineContainer}>
            {programmazioneProssimeOre.map((turno, index) => (
              <div key={`${turno.idTurno ?? turno.idLinea}-${turno.oraInizio}-${index}`} style={styles.turnoCardMini}>
                <span style={styles.orarioTurno}>
                  {formattaFasciaServizio(turno)}
                </span>
                <span style={styles.lineaDettaglio}>
                  <strong>{turno.codiceLinea || 'Linea'}</strong>
                  <span style={styles.direzioneTurno}>{turno.nomeLinea || 'Direzione non disponibile'}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

const styles = {
  card: {
    position: 'absolute',
    top: '120px',
    right: '25px',
    width: '360px',
    backgroundColor: '#ffffff',
    zIndex: 1100,
    borderRadius: '24px', 
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)',
    padding: '24px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    overflow: 'visible'
  },
  btnClose: {
    position: 'absolute',
    top: '16px',
    right: '20px',
    background: '#f5f5f7',
    border: 'none',
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#8e8e93',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1400
  },
  wrapperFluttuante: {
    width: '100%',
    height: '100px',
    position: 'relative',
    overflow: 'visible',
    marginBottom: '15px',
  },
  containerImmagine: {
    position: 'absolute',
    top: '-65px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '110%',
    height: '150px',
    backgroundColor: 'transparent',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible'
  },
  fotoBusMezzo: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.2))'
  },
  watermarkBrand: {
    position: 'absolute',
    top: '35px',
    left: '30px',
    color: '#e5e7eb',
    fontSize: '2.3rem',
    fontWeight: '900',
    zIndex: -1,
    opacity: 0.25,
    letterSpacing: '-1px',
    textTransform: 'uppercase'
  },
  infoMezzoContainer: {
    textAlign: 'center',
    marginTop: '5px',
    marginBottom: '12px'
  },
  matricolaTitolo: {
    margin: '0 0 4px 0',
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#1c1c1e',
    letterSpacing: '-0.5px'
  },
  targaEvidenziata: {
    color: '#48484a',
    fontWeight: '700'
  },
  modelloTesto: {
    margin: '0',
    fontSize: '0.9rem',
    color: '#8e8e93',
    fontWeight: '500'
  },
  trattaBox: {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#f1f3f8',
    padding: '10px 12px',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    marginTop: '10px',
    textAlign: 'center'
  },
  badgeCodiceLinea: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '48px',
    minHeight: '28px',
    boxSizing: 'border-box',
    backgroundColor: '#0f3d68',
    color: '#ffffff',
    padding: '3px 10px',
    borderRadius: '7px',
    fontWeight: '800',
    fontSize: '0.82rem',
    letterSpacing: '0.03em',
    flexShrink: 0
  },
  testoTratta: {
    display: 'block',
    width: '100%',
    fontSize: '0.82rem',
    color: '#243247',
    fontWeight: '600',
    textAlign: 'center',
    overflowWrap: 'anywhere',
    lineHeight: '1.35'
  },
  caratteristicheContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '15px'
  },
  infoPillolaTech: {
    backgroundColor: '#f2f2f7',
    color: '#3a3a3c',
    padding: '5px 12px',
    borderRadius: '8px',
    fontSize: '0.8rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    height: '30px',
    boxSizing: 'border-box'
  },
  iconaPillola: {
    width: '14px',
    height: '14px',
    objectFit: 'contain'
  },
  badgeRow: { display: 'flex', justifyContent: 'center', marginBottom: '16px' },
  badgeStato: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontWeight: '700',
    fontSize: '0.78rem',
    letterSpacing: '0.3px',
    textTransform: 'uppercase'
  },
  sezioneDinamica: { width: '100%' },
  warningBox: { 
    backgroundColor: '#fffde7', 
    borderLeft: '4px solid #fbc02d', 
    padding: '12px', 
    borderRadius: '12px', 
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    textAlign: 'left'
  },
  infoGpsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    backgroundColor: '#f2f2f7',
    padding: '14px 12px',
    borderRadius: '16px',
    textAlign: 'left'
  },
  avvisoGps: {
    gridColumn: 'span 2',
    color: '#92400e',
    backgroundColor: '#fef3c7',
    borderRadius: '8px',
    padding: '7px 9px',
    fontSize: '0.74rem',
    lineHeight: 1.35
  },
  gpsItem: { 
    fontSize: '0.82rem', 
    color: '#8e8e93', 
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  iconaTelemetria: {
    width: '14px',
    height: '14px',
    objectFit: 'contain'
  },
  fermataRowContainer: {
    gridColumn: 'span 2',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderTop: '1px solid #e5e5ea',
    paddingTop: '8px',
    marginTop: '4px'
  },
  iconaPercorso: {
    width: '18px',
    height: '18px',
    objectFit: 'contain',
    flexShrink: '0'
  },
  gpsItemFermata: { display: 'flex', flexDirection: 'column', gap: '2px' },
  etichettaFermata: { fontSize: '0.75rem', color: '#8e8e93', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.2px' },
  nomeFermataTesto: { fontSize: '0.9rem', color: '#1c1c1e', fontWeight: '700' },
  divider: { border: 0, borderTop: '1px solid #e5e5ea', margin: '18px 0' },
  apriTurni: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    width: '100%',
    minHeight: '44px',
    border: '1px solid #dce5ef',
    borderRadius: '12px',
    background: '#f8fafc',
    color: '#17324f',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'background 160ms ease, border-color 160ms ease'
  },
  conteggioTurni: {
    minWidth: '22px',
    height: '22px',
    padding: '0 6px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '11px',
    background: '#e8f1fa',
    color: '#315b82',
    fontSize: '0.72rem',
    fontWeight: 700
  },
  modalTitolo: {
    display: 'flex',
    alignItems: 'center',
    gap: '11px'
  },
  modalHeading: {
    margin: 0,
    color: '#0f2744',
    fontSize: '1rem',
    fontWeight: 700
  },
  emptyTurni: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 10px 8px',
    textAlign: 'center'
  },
  emptyIcon: {
    width: '42px',
    height: '42px',
    display: 'grid',
    placeItems: 'center',
    borderRadius: '50%',
    background: '#f1f5f9',
    color: '#718096'
  },
  iconaTurniTitle: {
    width: '22px',
    height: '22px',
    objectFit: 'contain'
  },
  sottoTestoOre: {
    margin: '4px 0 0',
    fontSize: '0.76rem',
    color: '#718096',
    fontWeight: 400
  },
  noTurni: {
    fontSize: '0.82rem',
    color: '#8e8e93',
    fontStyle: 'italic',
    margin: 0,
    textAlign: 'center'
  },
  timelineContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    textAlign: 'left'
  },
  turnoCardMini: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f8f9fa',
    border: '1px solid #e8edf3',
    borderRadius: '12px',
    fontSize: '0.82rem',
    borderLeft: '3px solid #2588d9'
  },
  orarioTurno: { fontWeight: 700, color: '#17324f', minWidth: '96px' },
  lineaDettaglio: { display: 'grid', gap: '3px', color: '#2c3e50', lineHeight: 1.4 },
  direzioneTurno: { color: '#64748b', fontSize: '0.76rem' },
  messaggio: { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', fontWeight: '500', color: '#8e8e93' },
  erroreBox: { color: '#b71c1c', backgroundColor: '#ffebee', padding: '16px', borderRadius: '16px', textAlign: 'center', fontSize: '0.9rem' }
};