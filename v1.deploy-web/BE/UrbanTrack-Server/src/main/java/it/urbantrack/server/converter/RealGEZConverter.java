package it.urbantrack.server.converter;

import it.urbantrack.server.domain.RealGEZ;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class RealGEZConverter extends BaseConverter<RealGEZ, Double> {
    public RealGEZConverter() {
        super(RealGEZ::value, RealGEZ::new);
    }
}
