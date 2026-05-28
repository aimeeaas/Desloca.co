package backend.desloca.Services;

import backend.desloca.Models.Enums.StatusViagem;
import backend.desloca.Models.Usuario;
import backend.desloca.Models.Viagem;
import backend.desloca.Repositories.ViagemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ViagemService {

    @Autowired
    private ViagemRepository viagemRepository;

    @Autowired
    private UsuarioService usuarioService;

    public List<Viagem> listarTodas() {
        return viagemRepository.findAll();
    }

    public Viagem buscarPorId(Long id) {
        return viagemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Viagem não encontrada"));
    }

    public Viagem salvar(Viagem viagem) {
        return viagemRepository.save(viagem);
    }

    public Viagem mudarStatus(Long id, StatusViagem status){
        return viagemRepository.findById(id)
                .map(viagem -> {
                    viagem.setStatus(status);
                    return viagemRepository.save(viagem);
                }).orElseThrow(() -> new RuntimeException("Viagem não encontrada"));
    }

    public Viagem atualizar(Long id, Viagem viagemAtualizada) {
        return viagemRepository.findById(id)
                .map(viagem -> {
                    viagem.setDestino(viagemAtualizada.getDestino());
                    viagem.setDataInicio(viagemAtualizada.getDataInicio());
                    viagem.setDataFim(viagemAtualizada.getDataFim());
                    viagem.setStatus(viagemAtualizada.getStatus());
                    viagem.setPoliticasViagem(viagemAtualizada.getPoliticasViagem());
                    viagem.setUsuarioResponsavel(viagemAtualizada.getUsuarioResponsavel());
                    if (viagemAtualizada.getUsuarios() != null && !viagemAtualizada.getUsuarios().isEmpty()) {
                        viagem.setUsuarios(viagemAtualizada.getUsuarios());
                    }
                    return viagemRepository.save(viagem);
                })
                .orElseThrow(() -> new RuntimeException("Viagem não encontrada!"));
    }

    public void deletar(Long id) {
        viagemRepository.deleteById(id);
    }

    public List<Viagem> listarViagensPorStatus(StatusViagem status) {
        return viagemRepository.findByStatus(status);
    }

    public List<Viagem> listarViagemPorUsuario(Long usuarioId){
        return viagemRepository.findByUsuarioId(usuarioId);
    }

    public List<Viagem> listarViagemPorGestor(Long gestorId){
        return viagemRepository.findByGestorId(gestorId);
    }

    public Viagem buscarProximaViagem(Long usuarioId) {
        List<Viagem> proximas = viagemRepository.findNextViagensByUsuario(usuarioId, LocalDateTime.now(), PageRequest.of(0, 1));
        return proximas.isEmpty() ? null : proximas.get(0);
    }

    @Transactional
    public List<Usuario> listarParticipantes(Long viagemId) {
        return viagemRepository.findById(viagemId)
                .map(Viagem::getUsuarios)
                .orElseThrow(() -> new RuntimeException("Viagem não encontrada"));
    }

    @Transactional
    public void adicionarColaborador(Long viagemId, Long usuarioId){
        Viagem viagem = viagemRepository.findById(viagemId)
                .orElseThrow(() -> new RuntimeException("Viagem não encontrada"));
        Usuario usuario = usuarioService.buscarPorId(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        if (viagem.getUsuarios().contains(usuario)){
            throw new RuntimeException("Usuário já está na viagem");
        }
        viagem.getUsuarios().add(usuario);
        viagemRepository.save(viagem);
    }

    @Transactional
    public void removerColaborador(Long viagemId, Long usuarioId){
        Viagem viagem = viagemRepository.findById(viagemId)
                .orElseThrow(() -> new RuntimeException("Viagem não encontrada"));
        Usuario usuario = usuarioService.buscarPorId(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        if (!viagem.getUsuarios().contains(usuario)){
            throw new RuntimeException("Usuário não pertence a esta viagem");
        }
        viagem.getUsuarios().remove(usuario);
        viagemRepository.save(viagem);
    }

}