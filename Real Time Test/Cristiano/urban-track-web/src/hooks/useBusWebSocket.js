import { useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import { WEBSOCKET_URL, WEBSOCKET_BUS_DETAILS_TOPIC } from '../constants/appConstants';
import SockJS from 'sockjs-client';

export function useBusWebSocket(onMessageReceived) {
  useEffect(() => {
    if (!onMessageReceived) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WEBSOCKET_URL),
      onConnect: () => {
        client.subscribe(WEBSOCKET_BUS_DETAILS_TOPIC, (message) => {
          const dati = JSON.parse(message.body);
          onMessageReceived(dati); 
        });
      },
    });

    client.activate();
    return () => client.deactivate();
  }, [onMessageReceived]);
}