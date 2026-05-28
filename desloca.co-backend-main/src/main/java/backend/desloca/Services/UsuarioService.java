package backend.desloca.Services;

import backend.desloca.DTOs.UsuarioAtualizarDTO;
import backend.desloca.Models.Usuario;
import backend.desloca.Repositories.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    // @Autowired
    // private PasswordEncoder passwordEncoder;

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Optional<Usuario> buscarPorEmail(String email) {
        return usuarioRepository.findByEmail(email);
    }

    public Optional<Usuario> buscarPorIdWithGestor(Long id) {
        return usuarioRepository.findByIdWithGestor(id);
    }

    public Optional<Usuario> buscarPorEmailWithGestor(String email) {
        return usuarioRepository.findByEmailWithGestor(email);
    }
    public Usuario salvar(Usuario usuario) {
        if (usuarioRepository.findByUsername(usuario.getUsername()).isPresent()) {
            throw new RuntimeException("Username já cadastrado!");
        }
        return usuarioRepository.save(usuario);
    }

    public Usuario atualizar(Long id, UsuarioAtualizarDTO dto) {
        return usuarioRepository.findByIdWithGestor(id)
                .map(usuario -> {
                    if (dto.nome() != null) usuario.setNome(dto.nome());
                    if (dto.cargo() != null) usuario.setCargo(dto.cargo());
                    if (dto.telefone() != null) usuario.setTelefone(dto.telefone());
                    if (dto.endereco() != null) usuario.setEndereco(dto.endereco());
                    return usuarioRepository.save(usuario);
                })
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));
    }

    public void deletar(Long id) {
        usuarioRepository.deleteById(id);
    }

    public List<Usuario> buscarPorGestor(Long id) {
        return usuarioRepository.findByGestor(id);
    }

    public List<Usuario> buscarPorGestorWithGestor(Long id) {
        return usuarioRepository.findByGestorWithGestor(id);
    }
}