package backend.desloca.Repositories;

import backend.desloca.DTOs.Viajante;
import backend.desloca.Models.Enums.StatusViagem;
import backend.desloca.Models.Viagem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ViagemRepository extends JpaRepository<Viagem, Long> {
    @Query("SELECT v FROM Viagem v JOIN v.usuarios u WHERE u.id = :usuarioId")
    List<Viagem> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    @Query("SELECT v FROM Viagem v WHERE v.usuarioResponsavel.id = :gestorId")
    List<Viagem> findByGestorId(@Param("gestorId") Long id);

    @Query("SELECT v FROM Viagem v WHERE v.status = :status")
    List<Viagem> findByStatus(@Param("status") StatusViagem status);

    @Query("SELECT COUNT(v) FROM Viagem v WHERE v.status = :status AND (:ids IS NULL OR v.usuarioResponsavel.id IN :ids)")
    Long viagensAtivas(@Param("status") StatusViagem status, @Param("ids") List<Long> ids);

    @Query("SELECT COUNT(v) FROM Viagem v WHERE v.status IN :statuses")
    Long countByStatusIn(@Param("statuses") List<StatusViagem> statuses);

    @Query("SELECT new backend.desloca.DTOs.Viajante(u.id, u.nome, COUNT(v)) FROM Viagem v JOIN v.usuarios u GROUP BY u.id, u.nome ORDER BY COUNT(v) DESC")
    List<Viajante> findTopViajantes(Pageable pageable);

    @Query("SELECT new backend.desloca.DTOs.Viajante(u.id, u.nome, COUNT(v)) FROM Viagem v JOIN v.usuarios u WHERE u.gestor.id = :gestorId GROUP BY u.id, u.nome ORDER BY COUNT(v) DESC")
    List<Viajante> findTopViajantesByGestor(@Param("gestorId") Long gestorId, Pageable pageable);

    @Query("SELECT DISTINCT v FROM Viagem v JOIN v.usuarios u WHERE u.gestor.id = :gestorId AND v.dataInicio > :now ORDER BY v.dataInicio ASC")
    List<Viagem> findNextViagensByGestor(@Param("gestorId") Long gestorId, @Param("now") LocalDateTime now, Pageable pageable);

    @Query("SELECT DISTINCT v FROM Viagem v JOIN v.usuarios u WHERE u.id = :usuarioId AND v.dataInicio > :now ORDER BY v.dataInicio ASC")
    List<Viagem> findNextViagensByUsuario(@Param("usuarioId") Long usuarioId, @Param("now") LocalDateTime now, Pageable pageable);
}

