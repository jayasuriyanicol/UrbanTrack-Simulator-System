import { useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import { WEBSOCKET_URL, WEBSOCKET_BUS_DETAILS_TOPIC } from '../constants/appConstants';

export function useBusWebSocket(onMessageReceived) {
  useEffect(() => {
    if (!onMessageReceived) return;

    const brokerUrl = `${WEBSOCKET_URL}/websocket`.replace(/^http/, 'ws');
    const client = new Client({
      brokerURL: brokerUrl,
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        client.subscribe(WEBSOCKET_BUS_DETAILS_TOPIC, (message) => {
          try {
            onMessageReceived(JSON.parse(message.body));
          } catch (error) {
            console.error('Messaggio WebSocket bus non valido:', error);
          }
        });
      },
      onStompError: (frame) => {
        console.error('Errore del broker WebSocket:', frame.headers.message);
      },
      onWebSocketError: (error) => {
        console.error('Errore di connessione WebSocket:', error);
      },
    });

    client.activate();
    return () => client.deactivate();
  }, [onMessageReceived]);
}