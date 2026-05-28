package backend.desloca.DTOs;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DespesaCriarDTO (
    String descricao,
    String categoria,
    LocalDateTime dataDespesa,
    BigDecimal valor,
    String moeda,
    Long viagemId
){}
