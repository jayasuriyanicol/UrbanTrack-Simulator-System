package it.urbantrack.server.converter;

import it.urbantrack.server.domain.IntGZ;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class IntGZConverter extends BaseConverter<IntGZ, Integer> {
    public IntGZConverter() {
        super(IntGZ::value, IntGZ::new);
    }
}