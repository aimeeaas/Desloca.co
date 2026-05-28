package backend.desloca.Controllers;
import org.springframework.beans.factory.annotation.Autowired;
import backend.desloca.DTOs.AutorizacaoDTO;
import backend.desloca.DTOs.UsuarioResponseDTO;
import backend.desloca.Models.Usuario;
import backend.desloca.Repositories.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("auth")
public class AutenticacaoController {

    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final UsuarioRepository usuarioRepository;

    public AutenticacaoController(
            AuthenticationManager authenticationManager,
            PasswordEncoder passwordEncoder,
            UsuarioRepository usuarioRepository
    ) {
        this.authenticationManager = authenticationManager;
        this.passwordEncoder = passwordEncoder;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDTO> login(@RequestBody AutorizacaoDTO dados ){
        try{
            var usernameSenha = new UsernamePasswordAuthenticationToken(dados.email(), dados.senha());
            var auth =this.authenticationManager.authenticate(usernameSenha);
            SecurityContextHolder.getContext().setAuthentication(auth); //
                Usuario usuario = (Usuario) auth.getPrincipal();
                Usuario u = usuarioRepository.findByIdWithGestor(usuario.getId())
                    .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
                    
            String nomeGestor;
            if (u.getGestor() != null) {
                nomeGestor = u.getGestor().getNome();
            } else {
                nomeGestor = null;
            }

            UsuarioResponseDTO dto = new UsuarioResponseDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getUsername(),
                usuario.getEmail(),
                usuario.getRole(),
                usuario.getTelefone(),
                usuario.getCargo(),
                usuario.getDataNascimento().toString(),
                usuario.getEndereco(),
                nomeGestor,
                u.getGestor() != null ? u.getGestor().getId() : null
            );

            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

    }

    // @PostMapping("/registro")
    // public ResponseEntity<Void> registrar(@RequestBody RegistroDTO dados){
    //     if (usuarioRepository.existsByUsername(dados.username())) {
    //         return ResponseEntity.badRequest().build();
    //     }
    //     String senhaCriptografada = passwordEncoder.encode(dados.senha());
    //     Usuario usuario = new Usuario(senhaCriptografada, dados.role(), dados.username());
    //     usuarioRepository.save(usuario);
    //     return ResponseEntity.ok().build();
    // }

    // @GetMapping("/me")
    // public ResponseEntity<UsuarioResponseDTO> me() {
    //     Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    //     if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
    //         return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    //     }
    //     Usuario usuario = (Usuario) authentication.getPrincipal();
    //     UsuarioResponseDTO dto = new UsuarioResponseDTO(
    //             usuario.getId(),
    //             usuario.getNome(),
    //             usuario.getUsername(),
    //             usuario.getEmail(),
    //             usuario.getRole(),
    //             usuario.getTelefone(),
    //             usuario.getCargo(),
    //             usuario.getDataNascimento().toString() ,
    //             usuario.getEndereco(),
    //             usuario.getGestor() != null ? usuario.getGestor().getNome() : null,
    //             usuario.getGestor() != null ? usuario.getGestor().getId() : null
    //     );
        
    //     return ResponseEntity.ok(dto);
    // }
}
