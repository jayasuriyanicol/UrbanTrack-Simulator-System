package it.urbantrack.server.exception;

public class DomainValidationException extends BadRequestException {
	private static final long serialVersionUID = 1L;

	public DomainValidationException() {
	}

	public DomainValidationException(String message) {
		super(message);
	}

	public DomainValidationException(Throwable cause) {
		super(cause);
	}

	public DomainValidationException(String message, Throwable cause) {
		super(message, cause);
	}

	public DomainValidationException(String message, Throwable cause, boolean enableSuppression,
			boolean writableStackTrace) {
		super(message, cause, enableSuppression, writableStackTrace);
	}
}
