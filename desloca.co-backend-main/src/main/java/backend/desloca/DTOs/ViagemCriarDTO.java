package backend.desloca.DTOs;

import java.time.LocalDateTime;
import java.util.List;

import backend.desloca.Models.Enums.StatusViagem;


public record ViagemCriarDTO (
    LocalDateTime dataInicio,
    LocalDateTime dataFim,
    String destino,
    String politicasViagem,
    Long usuarioResponsavelId,
    List<Long> participantesIds,
    StatusViagem status
){}