package it.urbantrack.server.interceptors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import it.urbantrack.server.dto.ResponseError;
import it.urbantrack.server.exception.*;

@RestControllerAdvice
public class GlobalExceptioHandler {
	@ExceptionHandler
	public ResponseEntity<ResponseError> handlerNotFound(NotFoundException err) {
		return new ResponseEntity<ResponseError>(new ResponseError(404, err.getMessage()), HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler
	public ResponseEntity<ResponseError> handlerConflict(ConflictException err) {
		return new ResponseEntity<ResponseError>(new ResponseError(409, err.getMessage()), HttpStatus.CONFLICT);
	}
}
