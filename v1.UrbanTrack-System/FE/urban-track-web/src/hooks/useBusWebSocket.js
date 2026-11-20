import { useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import { WEBSOCKET_URL, WEBSOCKET_BUS_DETAILS_TOPIC } from '../constants/appConstants';
import SockJS from 'sockjs-client';

export function useBusWebSocket(onMessageReceived) {
  useEffect(() => {
    if (!onMessageReceived) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WEBSOCKET_URL),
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