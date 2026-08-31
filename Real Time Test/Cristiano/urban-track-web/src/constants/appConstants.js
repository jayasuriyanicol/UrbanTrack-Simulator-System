import L from 'leaflet';

// API & WebSocket
export const API_BASE_URL = "http://localhost:8080/api";
export const WEBSOCKET_URL = "http://localhost:8080/socket/bus";
export const API_BUS_URL = API_BASE_URL + "/bus";
export const API_BUS_POSITIONS_URL = API_BUS_URL + "/posizioni";
export const API_LINES_URL = API_BASE_URL + "/linee";
export const WEBSOCKET_BUS_POSITIONS_TOPIC = "/info/bus/posizioni";
export const WEBSOCKET_BUS_DETAILS_TOPIC = "/info/bus/dettagli";

// Leaflet
export const MAP_TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
export const MAP_TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
export const MAP_DEFAULT_CENTER = [41.9028, 12.4964];
export const MAP_DEFAULT_ZOOM = 13;
export const BUS_MARKER_ICON_URL = "/assets/bus-marker-icon.png"; // TODO add credits for icon
export const BUS_ICON = new L.Icon({
  iconUrl: BUS_MARKER_ICON_URL,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});
export const DRIFT_INTERVAL_MS = 2500;

// Layout
export const LAYOUT_DRAWER_SIZE = "400px";

// Splash Screen (avvio applicativo)
export const SPLASH_LOGO_URL = "/assets/urbantrack-logo-white.png"; // TODO: aggiungere il file del logo in public/assets
export const SPLASH_DURATA_MS = 5000; // tempo di visualizzazione del logo
export const SPLASH_FADE_MS = 500;    // durata della dissolvenza in uscita

// Simulazione "tempo reale" corsa/fermate (ItinerarioCorsa)
export const SIMULAZIONE_TRATTA_MS = 6000;      // tempo simulato per percorrere una tratta fra due fermate
export const SIMULAZIONE_PAUSA_CAPOLINEA_MS = 4000; // pausa all'arrivo prima di far ripartire la demo dall'inizio

// Aggiornamento "tempo reale" card fermata
export const FERMATA_TICK_MS = 1000; // frequenza di ricalcolo del countdown arrivi