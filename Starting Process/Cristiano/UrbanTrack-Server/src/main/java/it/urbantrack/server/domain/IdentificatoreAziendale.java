package it.urbantrack.server.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import it.urbantrack.server.exception.DomainValidationException;

/**
 * Rappresenta l'identificatore aziendale univoco del mezzo (Matricola).
 * <p>
 * Il sistema accetta esclusivamente stringhe composte da esattamente 4 cifre numeriche.
 * Esempio valido: "9085", "1234".
 * </p>
 * @param value La stringa di 4 cifre che identifica il bus
 * @throws DomainValidationException se il valore è nullo o non ha 4 cifre-
 */
public record IdentificatoreAziendale(String value) {
	@JsonCreator
	public IdentificatoreAziendale {
		if (value == null || !value.matches("\\d{4}")) {
			throw new DomainValidationException(
					"error.validation.identificatore_aziendale");
		}
	}

	@JsonValue
	public String value() {
		return value;
	}
}