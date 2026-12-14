package it.urbantrack.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import java.security.Security;

@SpringBootApplication
@EnableScheduling
public class UrbanTrackServerApplication {

	public static void main(String[] args) {
		Security.setProperty("networkaddress.cache.ttl", "600");
		Security.setProperty("networkaddress.cache.negative.ttl", "0");
		SpringApplication.run(UrbanTrackServerApplication.class, args);
	}

}
