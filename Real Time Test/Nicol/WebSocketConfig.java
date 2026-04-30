package it.urbantrack.server.messageBroker; 

// ? Due to the large amount of data given in the frontend, we need to use WebSockets to send the data in real-time 
// ? We can also use the DB connection with the repository but to grow the project and to make it more scalable as a active listener for the bus position.

// ! In this class we configure the WebSocket & STOMP: 
// * 1. WEBSOCKET: is a protocol to create a tunnell for comunication as a radio, as a Subriber and a Publisher logic.
// * 2  STOMP: send messages in a specific format and we have also SockJS to support old browsers and proxy to avoid fallbacks.

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker

public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    // * So as we talked before, we "enable" the two methods to configure the message broker and to register the endpoint for the WebSocket connection.

    // * enable a simple message broker to send messages to the '/topic' destination.

    @Override
    public void configureMessageBroker(MessageBrokerRegistry configurazione) {
        
        configurazione.enableSimpleBroker( "/topic");
        // Prefisso per i messaggi inviati dal frontend al backend (se necessario)
        configurazione.setApplicationDestinationPrefixes("/app");
    }

    // * register the STOMP endpoint to connect the WebSocket, allowing cross-origin requests and SockJS for fallbacks.

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        
        registry.addEndpoint("/ws-urban-track")

                .setAllowedOrigins("http://localhost:8080/api/bus")

                // ? SockJS
                .withSockJS(); 
    }
}