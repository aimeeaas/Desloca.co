package backend.desloca.Repositories;

import backend.desloca.Models.Despesa;
import backend.desloca.Models.Enums.StatusReembolso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface DespesaRepository extends JpaRepository<Despesa, Long> {
    // filtrar por viagem, por id, por statuts

    @Query("SELECT d from Despesa d WHERE d.usuario.id = :usuarioId")
    List<Despesa> findByUsuarioId(Long usuarioId);
    @Query("SELECT d from Despesa d WHERE d.usuario.id = :idUsuario AND d.viagem.id = :idViagem")
    List<Despesa> findByViagemAndUsuario(@Param("idUsuario") Long idUsuario, @Param("idViagem") Long idViagem);
    @Query("SELECT d from Despesa d WHERE d.viagem.id = :idViagem")
    List<Despesa> findByViagem(Long idViagem);
    @Query("SELECT d from Despesa d WHERE d.statusReembolso = :status")
    List<Despesa> findByStatus(@Param("status") StatusReembolso status);

    @Query("SELECT d from Despesa d WHERE d.usuario.gestor.id = :gestorId")
    List<Despesa> findByGestorId(@Param("gestorId") Long gestorId);

    @Query("SELECT COALESCE(SUM(d.valor), 0) FROM Despesa d")
    BigDecimal somarGastoTotal();

    @Query("SELECT COALESCE(SUM(d.valor), 0) FROM Despesa d WHERE d.statusReembolso = 'APROVADO'")
    BigDecimal somarGastoTotalAprovado();

    @Query("SELECT COALESCE(SUM(d.valor), 0) FROM Despesa d WHERE (:ids IS NULL OR d.usuario.id IN :ids)")
    BigDecimal somarGastoPorUsuarios(@Param("ids") List<Long> ids);

    @Query("SELECT COALESCE(SUM(d.valor), 0) FROM Despesa d WHERE d.statusReembolso = 'APROVADO' AND (:ids IS NULL OR d.usuario.id IN :ids)")
    BigDecimal somarGastoPorUsuariosAprovado(@Param("ids") List<Long> ids);

    @Query("SELECT COUNT(d) FROM Despesa d WHERE d.statusReembolso = :status AND (:ids IS NULL OR d.usuario.id IN :ids)")
    Long reembolsosPendentes(@Param("ids") List<Long> ids, @Param("status") StatusReembolso status);

    @Query("SELECT d.categoria, COALESCE(SUM(d.valor),0) FROM Despesa d WHERE d.statusReembolso = :status AND (:ids IS NULL OR d.usuario.id IN :ids) GROUP BY d.categoria")
    List<Object[]> somarPorCategoria(@Param("status") StatusReembolso status, @Param("ids") List<Long> ids);

    @Query("SELECT COUNT(d) FROM Despesa d WHERE d.usuario.id = :usuarioId AND d.statusReembolso = :status")
    Long countByUsuarioIdAndStatus(@Param("usuarioId") Long usuarioId, @Param("status") StatusReembolso status);


}