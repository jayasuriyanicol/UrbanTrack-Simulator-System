package it.urbantrack.server.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ResponseError {
	private Integer status;
	private String message;
	private LocalDateTime timestamp;

	public ResponseError(String message, LocalDateTime timestamp) {
		this(400, message, timestamp);
	}

	public ResponseError(Integer status, String message) {
		this(status, message, LocalDateTime.now());
	}

	public ResponseError(String message) {
		this(400, message, LocalDateTime.now());
	}
}
