package backend.desloca.Repositories;

import backend.desloca.Models.Documento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DocumentoRepository extends JpaRepository<Documento, Long> {

    @Query("SELECT d from Documento d WHERE d.usuario.id = :usuarioId")
    List<Documento> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    @Query("SELECT d FROM Documento d WHERE d.usuario.gestor.id = :gestorId")
    List<Documento> findByGestorId(@Param("gestorId") Long gestorId);
}