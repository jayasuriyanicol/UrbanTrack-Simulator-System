import { API_BUS_URL } from '../constants/appConstants';

export const fetchDettagliServizioBus = async (idBus) => {
  try {
    const res = await fetch(`${API_BUS_URL}/${idBus}/dettagli`);
    if (!res.ok) {
      throw new Error(`Errore nella risposta del server: ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error("Errore nel recupero dei dettagli del servizio avanzato:", err);
    throw err;
  }
};