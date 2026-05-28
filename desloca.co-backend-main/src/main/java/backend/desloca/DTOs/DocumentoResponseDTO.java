package backend.desloca.DTOs;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record DocumentoResponseDTO (
    Long id,
    String nomeArquivo,
    String tipoDocumento,
    LocalDateTime dataUpload,
    LocalDate vencimento
) {}
