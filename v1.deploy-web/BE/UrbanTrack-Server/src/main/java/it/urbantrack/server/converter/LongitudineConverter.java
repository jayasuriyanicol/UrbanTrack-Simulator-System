package it.urbantrack.server.converter;

import it.urbantrack.server.domain.Longitudine;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LongitudineConverter extends BaseConverter<Longitudine, Double> {
    public LongitudineConverter() {
        super(Longitudine::value, Longitudine::new);
    }
}