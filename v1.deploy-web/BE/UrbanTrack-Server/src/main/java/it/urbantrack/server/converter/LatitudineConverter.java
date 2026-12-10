package it.urbantrack.server.converter;

import it.urbantrack.server.domain.Latitudine;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LatitudineConverter extends BaseConverter<Latitudine, Double> {
    public LatitudineConverter() {
        super(Latitudine::value, Latitudine::new);
    }
}