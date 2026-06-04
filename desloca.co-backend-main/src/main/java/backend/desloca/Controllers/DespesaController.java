package backend.desloca.Controllers;

import backend.desloca.DTOs.DespesaCriarDTO;
import backend.desloca.DTOs.DespesaResponseDTO;
import backend.desloca.Models.Despesa;
import backend.desloca.Models.Enums.CategoriaDespesa;
import backend.desloca.Services.DespesaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/despesas")
public class DespesaController {

    @Autowired
    private DespesaService despesaService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DespesaResponseDTO> criar(
            @RequestPart("despesa") DespesaCriarDTO dto,
            @RequestPart(value = "comprovante", required = false) MultipartFile comprovante,
            @RequestHeader("usuarioId") Long usuarioId
    ){
        System.out.println("[DespesaController] POST /api/despesas - usuarioId=" + usuarioId
                + ", categoria=" + dto.categoria() + ", viagemId=" + dto.viagemId()
                + ", valor=" + dto.valor() + ", comprovante=" + (comprovante != null && !comprovante.isEmpty() ? comprovante.getOriginalFilename() : "nenhum"));
        try {
            if (dto.viagemId() == null) {
                System.out.println("[DespesaController] ERRO: viagemId ausente");
                return ResponseEntity.badRequest().build();
            }
            if (dto.categoria() == null || dto.categoria().isBlank()) {
                System.out.println("[DespesaController] ERRO: categoria ausente");
                return ResponseEntity.badRequest().build();
            }

            despesaService.validarUsuarioNaViagem(usuarioId, dto.viagemId());
            CategoriaDespesa categoria = CategoriaDespesa.valueOf(dto.categoria().toUpperCase());

            String caminhoDoArquivo = null;
            String tipoArquivo = null;
            if (comprovante != null && !comprovante.isEmpty()) {
                caminhoDoArquivo = despesaService.salvarArquivoFisico(comprovante, usuarioId);
                tipoArquivo = comprovante.getContentType();
                System.out.println("[DespesaController] Comprovante salvo em: " + caminhoDoArquivo + ", tipo: " + tipoArquivo);
            }

            Despesa despesa = new Despesa();
            despesa.setDescricao(dto.descricao());
            despesa.setValor(dto.valor());
            despesa.setDataDespesa(dto.dataDespesa());
            despesa.setMoeda(dto.moeda());
            despesa.setComprovante(caminhoDoArquivo);
            despesa.setTipoArquivo(tipoArquivo);
            despesa.setCategoria(categoria);

            Despesa d = despesaService.salvar(despesa, usuarioId, dto.viagemId());
            System.out.println("[DespesaController] Despesa criada com id=" + d.getId());

            return ResponseEntity.status(HttpStatus.CREATED).body(converterParaDTO(d));
        } catch (IllegalArgumentException e) {
            System.out.println("[DespesaController] ERRO IllegalArgument: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (java.io.IOException e) {
            System.out.println("[DespesaController] ERRO IOException: " + e.getMessage());
            return ResponseEntity.internalServerError().build();
        } catch (RuntimeException e) {
            System.out.println("[DespesaController] ERRO Runtime: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<DespesaResponseDTO>> listar(
            @RequestParam(required = false) Long viagemId,
            @RequestParam(required = false) Long usuarioId
    ){
        List<Despesa> despesas;

        if (viagemId != null && usuarioId != null) {
            despesas = despesaService.listarPorViagemEUsuario(viagemId, usuarioId);
        } else if (viagemId != null) {
            despesas = despesaService.listarPorViagem(viagemId);
        } else if (usuarioId != null) {
            despesas = despesaService.listarPorUsuario(usuarioId);
        } else {
            despesas = despesaService.listarTodas();
        }

        List<DespesaResponseDTO> dtos = despesas.stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DespesaResponseDTO> buscar(@PathVariable Long id) {
        Despesa despesa = despesaService.buscarPorId(id);
        return ResponseEntity.ok(converterParaDTO(despesa));
    }

    @GetMapping("/{id}/comprovante")
    public ResponseEntity<org.springframework.core.io.Resource> downloadComprovante(@PathVariable Long id) {
        try {
            Despesa despesa = despesaService.buscarPorId(id);
            org.springframework.core.io.Resource resource = despesaService.prepararDownload(id);
            
            // Detecta o tipo correto do arquivo
            String contentType = despesa.getTipoArquivo();
            if (contentType == null || contentType.isEmpty()) {
                // Fallback para tipos baseados em extensão
                if (despesa.getComprovante().toLowerCase().endsWith(".pdf")) {
                    contentType = "application/pdf";
                } else if (despesa.getComprovante().toLowerCase().endsWith(".png")) {
                    contentType = "image/png";
                } else if (despesa.getComprovante().toLowerCase().endsWith(".jpg") 
                        || despesa.getComprovante().toLowerCase().endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                } else {
                    contentType = "application/octet-stream";
                }
            }
            
            return ResponseEntity.ok()
                    .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"comprovante_" + despesa.getId() + "\"")
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .body(resource);
        } catch (java.io.FileNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasRole('ADMIN') or hasRole('GESTOR')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> alterarStatus(
            @PathVariable Long id,
            @RequestParam String novoStatus) {
        despesaService.aprovarOuRejeitarReembolso(id, novoStatus);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/{usuarioId}")
    public ResponseEntity<List<DespesaResponseDTO>> minhasDespesas(@PathVariable Long usuarioId) {
        List<Despesa> despesas = despesaService.listarPorUsuario(usuarioId);
        List<DespesaResponseDTO> dtos = despesas.stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/equipe/{gestorId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('GESTOR')")
    public ResponseEntity<List<DespesaResponseDTO>> despesasEquipe(@PathVariable Long gestorId) {
        List<Despesa> despesas = despesaService.listarPorGestor(gestorId);
        List<DespesaResponseDTO> dtos = despesas.stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DespesaResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody DespesaCriarDTO dto) {
        Despesa despesa = despesaService.buscarPorId(id);
        despesa.setDescricao(dto.descricao());
        despesa.setValor(dto.valor());
        despesa.setDataDespesa(dto.dataDespesa());
        despesa.setMoeda(dto.moeda());
        if (dto.categoria() != null && !dto.categoria().isBlank()) {
            despesa.setCategoria(CategoriaDespesa.valueOf(dto.categoria().toUpperCase()));
        }
        Despesa atualizada = despesaService.atualizarSemComprovante(despesa);
        return ResponseEntity.ok(converterParaDTO(atualizada));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        despesaService.deletar(id);
        return ResponseEntity.noContent().build();
    }

    private DespesaResponseDTO converterParaDTO(Despesa despesa) {
        return new DespesaResponseDTO(
                despesa.getId(),
                despesa.getDescricao(),
                despesa.getCategoria() != null ? despesa.getCategoria().name() : null,
                despesa.getDataDespesa(),
                despesa.getValor(),
                despesa.getMoeda(),
                despesa.getViagem() != null ? despesa.getViagem().getId() : null,
                despesa.getUsuario() != null ? despesa.getUsuario().getId() : null,
                despesa.getUsuario() != null ? despesa.getUsuario().getNome() : null,
                despesa.getStatusReembolso() != null ? despesa.getStatusReembolso().name() : null,
                despesa.getComprovante(),
                despesa.getTipoArquivo()
        );
    }
}