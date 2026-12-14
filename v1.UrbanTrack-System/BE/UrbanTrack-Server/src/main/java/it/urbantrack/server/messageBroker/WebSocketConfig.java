package it.urbantrack.server.messageBroker; 

import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;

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




// ! This configuration establishes a real-time STOMP 'Radio Bridge': 
// ! it defines the entrance gate for clients (/api/bus) and the broadcasting frequency (/info) 
// ! used to push bus positions directly to the map without polling the database.

@Configuration
@EnableWebSocketMessageBroker

public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Value("${urbantrack.frontend-url:http://localhost:5173,https://urbantrack.eu}")
    private String frontendUrl;

    // * So as we talked before, we "enable" the two methods to configure the message broker and to register the endpoint for the WebSocket connection.

    // * enable a simple message broker to send messages to the '/topic' destination.

    @Override
    public void configureMessageBroker(MessageBrokerRegistry configurazione) {
        
        // ? OUTBOUND: Prefix for messages from Backend to Frontend (/info/posizioneBus)
        // ? The frontend must SUBSCRIBE to these topics to receive real-time updates.

        configurazione.enableSimpleBroker( "/info");
        
        // ? INBOUND: Prefix for messages from Frontend to Backend (/app/request-data)
        // ? Use this if the client needs to trigger specific @MessageMapping methods in Controllers.

        configurazione.setApplicationDestinationPrefixes("/app");
    }

    // * register the STOMP endpoint to connect the WebSocket, allowing cross-origin requests and SockJS for fallbacks.

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        
        // ? CONNECTION POINT: The physical URL where the client establishes the initial handshake.
       //  ? Includes CORS policy for Vite (port 5173) and SockJS fallback for connection stability.

        registry.addEndpoint("/socket/bus")
                .setAllowedOrigins(Arrays.stream(frontendUrl.split("\\s*,\\s*"))
                        .filter(origin -> !origin.isBlank())
                        .toArray(String[]::new))
                // ? SockJS
                .withSockJS(); 
    }
}