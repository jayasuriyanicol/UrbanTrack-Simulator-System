package it.urbantrack.server.converter;

import it.urbantrack.server.domain.IdentificatoreAziendale;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class IdentificatoreAziendaConverter extends BaseConverter<IdentificatoreAziendale, String> {
    public IdentificatoreAziendaConverter() {
        super(IdentificatoreAziendale::value, IdentificatoreAziendale::new);
    }
}
