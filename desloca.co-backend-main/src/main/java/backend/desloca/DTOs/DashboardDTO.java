package backend.desloca.DTOs;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardDTO(
        String role,
        BigDecimal gastoGlobalEmpresa,
        BigDecimal gastoGlobalAprovado,
        Long totalViagensAtivasEmpresa,
        Long reembolsosPendentesGlobais,
        Map<String, BigDecimal> despesasPorCategoriaGlobal,
        BigDecimal totalGastoEquipe,
        BigDecimal totalGastoEquipeAprovado,
        Long reembolsosPendentesEquipe,
        Map<String, BigDecimal> despesasPorCategoriaEquipe,
        Long despesasPendentes,
        DashboardViagemDTO proximaViagem,
        List<Viajante> topColaboradoresViajantes,
        List<DashboardViagemDTO> proximasViagensEquipe,
        Long quantidadeUsuariosCadastrados
) {}