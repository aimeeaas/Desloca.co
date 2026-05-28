package backend.desloca.Controllers;

import backend.desloca.DTOs.UsuarioAtualizarDTO;
import backend.desloca.DTOs.UsuarioCriarDTO;
import backend.desloca.DTOs.UsuarioResponseDTO;
import backend.desloca.Models.Usuario;
import backend.desloca.Services.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import backend.desloca.DTOs.MeuPerfilResponseDTO;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> criar(@RequestBody UsuarioCriarDTO dto) {
        Usuario u = new Usuario();
        u.setUsername(dto.username());
        u.setSenha(passwordEncoder.encode(dto.senha()));
        u.setRole(dto.role());
        u.setNome(dto.nome());
        u.setEmail(dto.email());
        u.setTelefone(dto.telefone());
        u.setCargo(dto.cargo());
        u.setDataNascimento(dto.dataNascimento());
        u.setEndereco(dto.endereco());
        
        if (dto.gestorId() != null) {
            Usuario gestor = usuarioService.buscarPorId(dto.gestorId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Gestor não encontrado com o ID fornecido!"));
            u.setGestor(gestor);
        }


        try {
            Usuario usuarioSalvo = usuarioService.salvar(u);
            return ResponseEntity.status(HttpStatus.CREATED).body(converterParaDTO(usuarioSalvo));
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/gestor/{id}/subordinados")
    public ResponseEntity<List<UsuarioResponseDTO>> listarSubordinados(@PathVariable("id") Long gestorId) {
        List<UsuarioResponseDTO> dtos = usuarioService.buscarPorGestorWithGestor(gestorId)
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorId(@PathVariable("id") Long id) {
        return usuarioService.buscarPorIdWithGestor(id)
                .map(usuario -> ResponseEntity.ok(converterParaDTO(usuario)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UsuarioResponseDTO> buscarPorEmail(@PathVariable("email") String email) {
        return usuarioService.buscarPorEmailWithGestor(email)
                .map(usuario -> ResponseEntity.ok(converterParaDTO(usuario)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> listar() {
        List<UsuarioResponseDTO> dtos = usuarioService.listarTodos()
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("update/{id}")
    public ResponseEntity atualizar(@PathVariable("id") Long id,
                                                        @RequestBody UsuarioAtualizarDTO dto) {
        Usuario atualizado = usuarioService.atualizar(id, dto);
        // return ResponseEntity.ok(converterParaDTO(atualizado));
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable("id") Long id) {
        usuarioService.deletar(id);
    }

    private UsuarioResponseDTO converterParaDTO(Usuario usuario) {
        return new UsuarioResponseDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getUsername(),
                usuario.getEmail(),
                usuario.getRole(),
                usuario.getTelefone(),
                usuario.getCargo(),
                usuario.getDataNascimento().toString(),
                usuario.getEndereco(),
                usuario.getGestor() != null ? usuario.getGestor().getNome() : null,
                usuario.getGestor() != null ? usuario.getGestor().getId() : null
        );
    }

    @GetMapping("/perfil/{usuarioId}")
    public ResponseEntity<MeuPerfilResponseDTO> verMeuPerfil(@PathVariable Long usuarioId) {
        return usuarioService.buscarPorIdWithGestor(usuarioId)
                .map(usuarioLogado -> {
                    String nomeGerente = (usuarioLogado.getGestor() != null) ? usuarioLogado.getGestor().getNome() : "Não possui";
                    String emailGerente = (usuarioLogado.getGestor() != null) ? usuarioLogado.getGestor().getEmail() : "N/A";

                    long totalViagensParticipadas = usuarioLogado.getViagens() != null ? usuarioLogado.getViagens().size() : 0;
                    long totalViagensResponsavel = usuarioLogado.getViagensResponsavel() != null ? usuarioLogado.getViagensResponsavel().size() : 0;
                    long totalSubordinados = usuarioLogado.getSubordinados() != null ? usuarioLogado.getSubordinados().size() : 0;

                    MeuPerfilResponseDTO dto = new MeuPerfilResponseDTO(
                            usuarioLogado.getId(),
                            usuarioLogado.getNome(),
                            usuarioLogado.getUsername(),
                            usuarioLogado.getEmail(),
                            usuarioLogado.getTelefone(),
                            usuarioLogado.getDataNascimento(),
                            usuarioLogado.getEndereco(),
                            usuarioLogado.getRole().name(),
                            nomeGerente,
                            emailGerente,
                            totalViagensParticipadas,
                            totalViagensResponsavel,
                            totalSubordinados
                    );

                    return ResponseEntity.ok(dto);
                })
                .orElse(ResponseEntity.notFound().build());
    }

}