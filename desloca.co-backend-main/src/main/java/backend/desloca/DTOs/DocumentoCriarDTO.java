package backend.desloca.DTOs;
import java.time.LocalDate;

public record DocumentoCriarDTO (
    String tipoDocumento,
    LocalDate vencimento,
    boolean obrigatorio
) {}