package it.urbantrack.server.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@EqualsAndHashCode(callSuper = true)
public class MonitoraggioBusDTO extends PosizioneBusLoggerDTO {
    private Integer idBus;
}