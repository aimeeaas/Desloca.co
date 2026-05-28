package backend.desloca.Services;

import backend.desloca.DTOs.DashboardDTO;
import backend.desloca.DTOs.DashboardViagemDTO;
import backend.desloca.DTOs.Viajante;
import backend.desloca.Models.Usuario;
import backend.desloca.Models.Enums.StatusReembolso;
import backend.desloca.Models.Enums.StatusViagem;
import backend.desloca.Models.Viagem;
import backend.desloca.Repositories.DespesaRepository;
import backend.desloca.Repositories.UsuarioRepository;
import backend.desloca.Repositories.ViagemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private DespesaRepository despesaRepository;

    @Autowired
    private ViagemRepository viagemRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    private static final int TOP_VIAJANTES_LIMIT = 5;
    private static final int PROXIMAS_VIAGENS_LIMIT = 5;

    public DashboardDTO construirDashboard(Long usuarioId) {
        Usuario logado = usuarioService.buscarPorId(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado para o Dashboard"));

        BigDecimal gastoGlobalEmpresa = null;
        BigDecimal gastoGlobalAprovado = null;
        Long totalViagensAtivasEmpresa = null;
        Long reembolsosPendentesGlobais = null;
        Map<String, BigDecimal> despesasPorCategoriaGlobal = null;

        BigDecimal totalGastoEquipe = null;
        BigDecimal totalGastoEquipeAprovado = null;
        Long reembolsosPendentesEquipe = null;
        Map<String, BigDecimal> despesasPorCategoriaEquipe = null;

        Long despesasPendentes = null;
        DashboardViagemDTO proximaViagem = null;

        List<Viajante> topColaboradoresViajantes = null;
        List<DashboardViagemDTO> proximasViagensEquipe = null;
        Long quantidadeUsuariosCadastrados = null;

        if ("ADMIN".equals(logado.getRole().name())) {
            gastoGlobalEmpresa = despesaRepository.somarGastoTotal();
            gastoGlobalAprovado = despesaRepository.somarGastoTotalAprovado();
            totalViagensAtivasEmpresa = viagemRepository.countByStatusIn(List.of(StatusViagem.PLANEJADA, StatusViagem.EM_ANDAMENTO));
            reembolsosPendentesGlobais = despesaRepository.reembolsosPendentes(null, StatusReembolso.PENDENTE);
            despesasPorCategoriaGlobal = mapearDespesasPorCategoria(despesaRepository.somarPorCategoria(StatusReembolso.APROVADO, null));
            topColaboradoresViajantes = viagemRepository.findTopViajantes(PageRequest.of(0, TOP_VIAJANTES_LIMIT));
            quantidadeUsuariosCadastrados = usuarioRepository.count();
        } else if ("GESTOR".equals(logado.getRole().name())) {
            List<Long> subordinadosIds = usuarioRepository.findByGestor(logado.getId())
                    .stream()
                    .map(Usuario::getId)
                    .toList();

            totalGastoEquipe = subordinadosIds.isEmpty() ? BigDecimal.ZERO : despesaRepository.somarGastoPorUsuarios(subordinadosIds);
            totalGastoEquipeAprovado = subordinadosIds.isEmpty() ? BigDecimal.ZERO : despesaRepository.somarGastoPorUsuariosAprovado(subordinadosIds);
            reembolsosPendentesEquipe = subordinadosIds.isEmpty() ? 0L : despesaRepository.reembolsosPendentes(subordinadosIds, StatusReembolso.PENDENTE);
            despesasPorCategoriaEquipe = subordinadosIds.isEmpty() ? Map.of() : mapearDespesasPorCategoria(despesaRepository.somarPorCategoria(StatusReembolso.APROVADO, subordinadosIds));
            topColaboradoresViajantes = subordinadosIds.isEmpty() ? List.of() : viagemRepository.findTopViajantesByGestor(logado.getId(), PageRequest.of(0, TOP_VIAJANTES_LIMIT));
            proximasViagensEquipe = viagemRepository.findNextViagensByGestor(logado.getId(), LocalDateTime.now(), PageRequest.of(0, PROXIMAS_VIAGENS_LIMIT))
                    .stream()
                    .map(v -> new DashboardViagemDTO(
                            v.getId(),
                            v.getDestino(),
                            v.getDataInicio(),
                            v.getDataFim(),
                            v.getUsuarioResponsavel() != null ? v.getUsuarioResponsavel().getId() : null,
                            v.getUsuarioResponsavel() != null ? v.getUsuarioResponsavel().getNome() : null
                    ))
                    .toList();
        } else if ("COLABORADOR".equals(logado.getRole().name())) {
            despesasPendentes = despesaRepository.countByUsuarioIdAndStatus(logado.getId(), StatusReembolso.PENDENTE);
            List<Viagem> proximas = viagemRepository.findNextViagensByUsuario(logado.getId(), LocalDateTime.now(), PageRequest.of(0, 1));
            if (!proximas.isEmpty()) {
                var v = proximas.get(0);
                proximaViagem = new DashboardViagemDTO(
                        v.getId(),
                        v.getDestino(),
                        v.getDataInicio(),
                        v.getDataFim(),
                        v.getUsuarioResponsavel() != null ? v.getUsuarioResponsavel().getId() : null,
                        v.getUsuarioResponsavel() != null ? v.getUsuarioResponsavel().getNome() : null
                );
            }
        }

        return new DashboardDTO(
                logado.getRole().name(),
                gastoGlobalEmpresa,
                gastoGlobalAprovado,
                totalViagensAtivasEmpresa,
                reembolsosPendentesGlobais,
                despesasPorCategoriaGlobal,
                totalGastoEquipe,
                totalGastoEquipeAprovado,
                reembolsosPendentesEquipe,
                despesasPorCategoriaEquipe,
                despesasPendentes,
                proximaViagem,
                topColaboradoresViajantes,
                proximasViagensEquipe,
                quantidadeUsuariosCadastrados
        );
    }

    private Map<String, BigDecimal> mapearDespesasPorCategoria(List<Object[]> resultados) {
        Map<String, BigDecimal> mapa = new HashMap<>();
        for (Object[] linha : resultados) {
            if (linha.length >= 2 && linha[0] != null && linha[1] != null) {
                mapa.put(linha[0].toString(), (BigDecimal) linha[1]);
            }
        }
        return mapa;
    }
}