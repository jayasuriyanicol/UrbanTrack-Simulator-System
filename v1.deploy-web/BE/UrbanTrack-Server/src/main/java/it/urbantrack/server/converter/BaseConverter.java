package it.urbantrack.server.converter;

import jakarta.persistence.AttributeConverter;
import java.util.function.Function;

/**
 * Generic converter for value objects (records).
 * X = Record type (for example, IntGZ).
 * Y = Database type (for example, Integer).
 */
public abstract class BaseConverter<X, Y> implements AttributeConverter<X, Y> {

	private final Function<X, Y> toDb;
	private final Function<Y, X> fromDb;

	protected BaseConverter(Function<X, Y> toDb, Function<Y, X> fromDb) {
		this.toDb = toDb;
		this.fromDb = fromDb;
	}

	@Override
	public Y convertToDatabaseColumn(X attribute) {
		return attribute == null ? null : toDb.apply(attribute);
	}

	@Override
	public X convertToEntityAttribute(Y dbData) {
		return dbData == null ? null : fromDb.apply(dbData);
	}
}