package backend.desloca.DTOs;

import java.time.LocalDateTime;
import java.util.List;

public record ViagemResponseDTO(
    Long id,
    LocalDateTime dataInicio,
    LocalDateTime dataFim,
    String destino,
    String politicasViagem,
    Long usuarioResponsavelId,
    String usuarioResponsavel,
    List<String> participantesIds,
    String status
) {}