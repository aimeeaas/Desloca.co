package backend.desloca.Controllers;

import backend.desloca.DTOs.ViagemCriarDTO;
import backend.desloca.DTOs.ViagemResponseDTO;
import backend.desloca.DTOs.UsuarioResponseDTO;
import backend.desloca.Models.Enums.StatusViagem;
import backend.desloca.Models.Usuario;
import backend.desloca.Models.Viagem;
import backend.desloca.Services.UsuarioService;
import backend.desloca.Services.ViagemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/viagens")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ViagemController {

    @Autowired
    private ViagemService viagemService;

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping
    public ResponseEntity<ViagemResponseDTO> criar(@RequestBody ViagemCriarDTO dto){
        try {
            validarDto(dto);
            Viagem viagem = new Viagem();
            converterParaEntidade(dto, viagem);

            Viagem salva = viagemService.salvar(viagem);
            return ResponseEntity.status(HttpStatus.CREATED).body(converterParaDTO(salva));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ViagemResponseDTO> buscarPorId(@PathVariable Long id){
        Viagem v = viagemService.buscarPorId(id);
        return ResponseEntity.ok(converterParaDTO(v));
    }

    @GetMapping
    public ResponseEntity<List<ViagemResponseDTO>> listarTodas(){
        List<ViagemResponseDTO> dtos = viagemService.listarTodas()
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/usuario/{id}")
    public ResponseEntity<List<ViagemResponseDTO>> listarPorUsuario(@PathVariable Long id){
        List<ViagemResponseDTO> dtos = viagemService.listarViagemPorUsuario(id)
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/proxima/{usuarioId}")
    public ResponseEntity<ViagemResponseDTO> proximaViagem(@PathVariable Long usuarioId) {
        Viagem viagem = viagemService.buscarProximaViagem(usuarioId);
        if (viagem == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(converterParaDTO(viagem));
    }

    @GetMapping("/gestor/{id}")
    public ResponseEntity<List<ViagemResponseDTO>> listarViagemPorGestor(@PathVariable Long id){
        List<ViagemResponseDTO> dtos = viagemService.listarViagemPorGestor(id)
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}/participantes")
    public ResponseEntity<List<UsuarioResponseDTO>> listarParticipantes(@PathVariable Long id){
        return ResponseEntity.ok(listarParticipantesDTOS(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ViagemResponseDTO> atualizar(@PathVariable Long id, @RequestBody ViagemCriarDTO dto){
        try {
            validarDto(dto);
            Viagem dadosNovos = new Viagem();
            dadosNovos.setUsuarios(null);
            converterParaEntidade(dto, dadosNovos);

            Viagem atualizada = viagemService.atualizar(id, dadosNovos);
            return ResponseEntity.ok(converterParaDTO(atualizada));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id){
        viagemService.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ViagemResponseDTO> alterarStatus(@PathVariable Long id, @RequestParam StatusViagem status){
        Viagem atualizada = viagemService.mudarStatus(id, status);
        return ResponseEntity.ok(converterParaDTO(atualizada));
    }

    @PutMapping("/{id}/participantes/{usuarioId}")
    public ResponseEntity<Void> adicionarColaborador(@PathVariable Long id, @PathVariable Long usuarioId) {
        viagemService.adicionarColaborador(id, usuarioId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/participantes/{usuarioId}")
    public ResponseEntity<Void> removerColaborador(@PathVariable Long id, @PathVariable Long usuarioId) {
        viagemService.removerColaborador(id, usuarioId);
        return ResponseEntity.noContent().build();
    }

    private ViagemResponseDTO converterParaDTO(Viagem viagem) {
        List<String> participantes = viagem.getUsuarios().stream()
                .map(Usuario::getNome)
                .toList();
        return new ViagemResponseDTO(
                viagem.getId(),
                viagem.getDataInicio(),
                viagem.getDataFim(),
                viagem.getDestino(),
                viagem.getPoliticasViagem(),
                viagem.getUsuarioResponsavel() != null ? viagem.getUsuarioResponsavel().getId() : null,
                viagem.getUsuarioResponsavel() != null ? viagem.getUsuarioResponsavel().getNome() : null,
                participantes,
                viagem.getStatus().toString()
        );
    }

    private void converterParaEntidade(ViagemCriarDTO dto, Viagem viagem) {
        viagem.setDataInicio(dto.dataInicio());
        viagem.setDataFim(dto.dataFim());
        viagem.setStatus(dto.status());
        viagem.setDestino(dto.destino());
        viagem.setPoliticasViagem(dto.politicasViagem());

        if (dto.usuarioResponsavelId() != null) {
            Usuario responsavel = usuarioService.buscarPorId(dto.usuarioResponsavelId())
                    .orElseThrow(() -> new RuntimeException("Usuário responsável não encontrado"));
            viagem.setUsuarioResponsavel(responsavel);
        }

        if (dto.participantesIds() != null) {
            List<Usuario> participantes = dto.participantesIds().stream()
                    .map(usuarioId -> usuarioService.buscarPorId(usuarioId)
                            .orElseThrow(() -> new RuntimeException("Participante não encontrado")))
                    .toList();
            viagem.setUsuarios(participantes);
        }
    }

    private UsuarioResponseDTO converterUsuarioParaDTO(Usuario usuario) {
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

    private void validarDto(ViagemCriarDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("Dados da viagem são obrigatórios");
        }
        if (dto.dataInicio() == null || dto.dataFim() == null || dto.destino() == null || dto.status() == null) {
            throw new IllegalArgumentException("Data de início, fim, destino e status são obrigatórios");
        }
        if (dto.dataFim().isBefore(dto.dataInicio())) {
            throw new IllegalArgumentException("Data fim deve ser igual ou posterior à data início");
        }
    }

    private List<UsuarioResponseDTO> listarParticipantesDTOS(Long viagemId){
        List<UsuarioResponseDTO> dtos = viagemService.listarParticipantes(viagemId)
                .stream()
                .map(this::converterUsuarioParaDTO)
                .collect(Collectors.toList());
        return dtos;
    }
}
