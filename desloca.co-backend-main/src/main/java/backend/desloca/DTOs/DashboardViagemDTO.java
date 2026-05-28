package backend.desloca.DTOs;

import java.time.LocalDateTime;

public record DashboardViagemDTO(
        Long viagemId,
        String destino,
        LocalDateTime dataInicio,
        LocalDateTime dataFim,
        Long usuarioId,
        String usuarioNome
) {}
