import L from 'leaflet';

// API & WebSocket
export const API_BASE_URL = "http://localhost:8080/api";
export const WEBSOCKET_URL = "http://localhost:8080/socket/bus";
export const API_BUS_URL = API_BASE_URL + "/bus";
export const API_BUS_POSITIONS_URL = API_BUS_URL + "/posizioni";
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
export const DRIFT_INTERVAL_MS = 2500; // Should match the refresh interval of polling to ensure smooth animation

// Layout
export const LAYOUT_DRAWER_SIZE = "400px";

// Temporary
export const REFRESH_INTERVAL_MS = 2500;