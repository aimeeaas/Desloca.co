package backend.desloca.Controllers;

import backend.desloca.DTOs.DocumentoCriarDTO;
import backend.desloca.DTOs.DocumentoResponseDTO;
import backend.desloca.Models.Documento;
import backend.desloca.Services.DocumentoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/documentos")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class DocumentoController {

    @Autowired
    private DocumentoService documentoService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentoResponseDTO> upload(
            @RequestPart("documento") MultipartFile documento,
            @RequestHeader("usuarioId") Long usuarioId,
            @RequestPart("docDados") DocumentoCriarDTO dto
    ){
        System.out.println("[DocumentoController] POST /upload - usuarioId=" + usuarioId
                + ", tipo=" + dto.tipoDocumento() + ", arquivo=" + (documento != null ? documento.getOriginalFilename() : "null")
                + ", vencimento=" + dto.vencimento());
        try {
            Documento docDados = new Documento();
            docDados.setVencimento(dto.vencimento());
            docDados.setEhObrigatorio(dto.obrigatorio());
            docDados.setTipoDocumento(dto.tipoDocumento());

            Documento documentoSalvo = documentoService.salvarArquivoFisicoeLogico(documento, docDados, usuarioId);
            System.out.println("[DocumentoController] Documento salvo com id=" + documentoSalvo.getId());
            DocumentoResponseDTO responseDTO = new DocumentoResponseDTO(
                    documentoSalvo.getId(),
                    documentoSalvo.getNomeArquivoOriginal(),
                    documentoSalvo.getTipoDocumento(),
                    documentoSalvo.getDataUpload(),
                    documentoSalvo.getVencimento()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
        } catch (RuntimeException e) {
            System.out.println("[DocumentoController] ERRO Runtime: " + e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (IOException e) {
            System.out.println("[DocumentoController] ERRO IOException: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{usuarioId}")
    public ResponseEntity<List<String>> listarArquivos(@PathVariable("usuarioId") Long usuarioId){
        List<String> arquivos = documentoService.listarNomesArquivos(usuarioId);
        return ResponseEntity.ok(arquivos);
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id){
        try {
            Documento doc = documentoService.buscarPorId(id);
            Resource resource = documentoService.prepararDownload(id);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(doc.getTipoArquivo()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getNomeArquivo() + "\"")
                    .body(resource);
        } catch(FileNotFoundException e){
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/meus/{usuarioId}")
    public ResponseEntity<List<DocumentoResponseDTO>> meusDocumentos(@PathVariable Long usuarioId){
        List<Documento> documentos = documentoService.listarPorUsuario(usuarioId);
        List<DocumentoResponseDTO> dtos = documentos.stream()
                .map(doc -> new DocumentoResponseDTO(
                        doc.getId(),
                        doc.getNomeArquivoOriginal(),
                        doc.getTipoDocumento(),
                        doc.getDataUpload(),
                        doc.getVencimento()
                ))
                .toList();
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/equipe/{gestorId}")
    public ResponseEntity<List<DocumentoResponseDTO>> documentosEquipe(@PathVariable Long gestorId){
        List<Documento> documentos = documentoService.listarPorGestor(gestorId);
        List<DocumentoResponseDTO> dtos = documentos.stream()
                .map(doc -> new DocumentoResponseDTO(
                        doc.getId(),
                        doc.getNomeArquivoOriginal(),
                        doc.getTipoDocumento(),
                        doc.getDataUpload(),
                        doc.getVencimento()
                ))
                .toList();
        return ResponseEntity.ok(dtos);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        documentoService.deletar(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<DocumentoResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody DocumentoCriarDTO dto){
        Documento documento = documentoService.buscarPorId(id);
        documento.setVencimento(dto.vencimento());
        documento.setEhObrigatorio(dto.obrigatorio());
        documento.setTipoDocumento(dto.tipoDocumento());
        Documento atualizado = documentoService.atualizar(documento);
        
        return ResponseEntity.ok(new DocumentoResponseDTO(
                atualizado.getId(),
                atualizado.getNomeArquivoOriginal(),
                atualizado.getTipoDocumento(),
                atualizado.getDataUpload(),
                atualizado.getVencimento()
        ));
    }
}