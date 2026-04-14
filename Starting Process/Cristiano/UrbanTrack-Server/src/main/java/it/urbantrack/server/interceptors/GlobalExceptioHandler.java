package it.urbantrack.server.interceptors;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import it.urbantrack.server.dto.ResponseError;
import it.urbantrack.server.exception.*;

@RestControllerAdvice
public class GlobalExceptioHandler {
	@Autowired
	private MessageSource messageSource;

	@ExceptionHandler
	public ResponseEntity<ResponseError> handlerDomainValidation(DomainValidationException err) {
		String response_msg = messageSource.getMessage(err.getMessage(), null, Locale.ITALIAN);

		return new ResponseEntity<ResponseError>(new ResponseError(response_msg), HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler
	public ResponseEntity<ResponseError> handlerNotFound(NotFoundException err) {
		return new ResponseEntity<ResponseError>(new ResponseError(404, err.getMessage()), HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler
	public ResponseEntity<ResponseError> handlerConflict(ConflictException err) {
		return new ResponseEntity<ResponseError>(new ResponseError(409, err.getMessage()), HttpStatus.CONFLICT);
	}

	@ExceptionHandler
    public ResponseEntity<ResponseError> handleDataIntegrity(DataIntegrityViolationException err) {
        String msg = messageSource.getMessage(
        		"error.database.conflict", new Object[] {}, Locale.ITALIAN
        );
        
        return new ResponseEntity<>(new ResponseError(409, msg), HttpStatus.CONFLICT);
    }
}
