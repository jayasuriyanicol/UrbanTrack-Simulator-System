package it.urbantrack.server.converter;

import it.urbantrack.server.domain.IntGEZ;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class IntGEZConverter extends BaseConverter<IntGEZ, Integer> {
    public IntGEZConverter() {
        super(IntGEZ::value, IntGEZ::new);
    }
}