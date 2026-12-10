package it.urbantrack.server.exception;

public class EntityExistsException extends ConflictException {
	private static final long serialVersionUID = 1L;

	public EntityExistsException() {
		super();
	}

	public EntityExistsException(String message, Throwable cause, boolean enableSuppression,
			boolean writableStackTrace) {
		super(message, cause, enableSuppression, writableStackTrace);
	}

	public EntityExistsException(String message, Throwable cause) {
		super(message, cause);
	}

	public EntityExistsException(String message) {
		super(message);
	}

	public EntityExistsException(Throwable cause) {
		super(cause);
	}
}
