package it.urbantrack.server.dto;

import it.urbantrack.server.domain.*;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PosizioneDTO {
    private Latitudine latitudine;
    private Longitudine longitudine;
}
