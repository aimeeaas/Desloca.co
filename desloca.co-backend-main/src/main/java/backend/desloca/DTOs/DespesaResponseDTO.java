package backend.desloca.DTOs;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DespesaResponseDTO (
    Long id,
    String descricao,
    String categoria,
    LocalDateTime dataDespesa,
    BigDecimal valor,
    String moeda,
    Long viagemId,
    Long usuarioId,
    String usuario,
    String statusReembolso,
    String comprovante,
    String tipoArquivo
){}
