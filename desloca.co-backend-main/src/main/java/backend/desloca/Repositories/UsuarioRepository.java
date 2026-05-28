package backend.desloca.Repositories;

import backend.desloca.Models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query("SELECT u FROM Usuario u WHERE u.gestor.id = :gestorId")
    List<Usuario> findByGestor(@Param("gestorId") Long gestorId);

    @Query("SELECT u FROM Usuario u LEFT JOIN FETCH u.gestor WHERE u.gestor.id = :gestorId")
    List<Usuario> findByGestorWithGestor(@Param("gestorId") Long gestorId);

    @Query("SELECT u FROM Usuario u WHERE u.username = :username")
    Optional<Usuario> findByUsername(@Param("username") String username);

    @Query("SELECT u FROM Usuario u LEFT JOIN FETCH u.gestor WHERE u.id = :id")
    Optional<Usuario> findByIdWithGestor(@Param("id") Long id);

    @Query("SELECT u FROM Usuario u LEFT JOIN FETCH u.gestor WHERE u.email = :email")
    Optional<Usuario> findByEmailWithGestor(@Param("email") String email);

    @Query("SELECT u FROM Usuario u WHERE u.email = :email")
    Optional<Usuario> findByEmail(@Param("email") String email);

    @Query("SELECT COUNT(u) > 0 FROM Usuario u WHERE u.email = :email")
    boolean existsByEmail(@Param("email") String email);

    @Query("SELECT COUNT(u) > 0 FROM Usuario u WHERE u.username = :username")
    boolean existsByUsername(@Param("username") String username);

}