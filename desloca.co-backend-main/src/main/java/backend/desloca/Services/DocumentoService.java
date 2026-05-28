package backend.desloca.Services;


import backend.desloca.Models.Documento;
import backend.desloca.Models.Usuario;
import backend.desloca.Repositories.DocumentoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DocumentoService {

    @Autowired
    private DocumentoRepository documentoRepository;

    @Autowired
    private UsuarioService usuarioService;

    private final Path caminhoRaiz = Paths.get(System.getProperty("user.dir"), "src", "main", "resources", "uploads", "documentos");

    public Documento salvarArquivoFisicoeLogico(MultipartFile arquivo, Documento documento, Long usuarioId) throws IOException
    {
        List<String> permitidos = List.of(
                "application/pdf",
                "image/png",
                "image/jpeg"
        );

        if (!permitidos.contains(arquivo.getContentType())) {
            throw new RuntimeException("Tipo de arquivo inválido");
        }

        Usuario usuario = usuarioService.buscarPorId(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        if (!Files.exists(caminhoRaiz)) Files.createDirectories(caminhoRaiz);
        Path pastaUsuario = caminhoRaiz.resolve(usuarioId.toString());
        if (!Files.exists(pastaUsuario)) Files.createDirectories(pastaUsuario);

        String nomeOriginal = Paths.get(arquivo.getOriginalFilename() == null ? "arquivo" : arquivo.getOriginalFilename())
            .getFileName()
            .toString();
        String nomeFinal = UUID.randomUUID() + "_" + nomeOriginal; // evitar sobrescrever se mandar dois arquivos com mesmo nome
        Path destino = pastaUsuario.resolve(nomeFinal);

        Files.copy(arquivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);

        Documento doc = new Documento();
        doc.setNomeArquivo(nomeFinal);
        doc.setNomeArquivoOriginal(nomeOriginal);
        doc.setTipoDocumento(documento.getTipoDocumento());
        doc.setTipoArquivo(arquivo.getContentType());
        doc.setEhObrigatorio(documento.isEhObrigatorio());
        doc.setCaminho(destino.toString());
        doc.setUsuario(usuario);
        doc.setVencimento(documento.getVencimento());
        doc.setDataUpload(LocalDateTime.now());
        documentoRepository.save(doc);
        return doc;
    }

    public List<String> listarNomesArquivos(Long usuarioId) {
        List<Documento> documentos = documentoRepository.findByUsuarioId(usuarioId);
        List<String> nomes = documentos.stream().map(Documento::getNomeArquivoOriginal).collect(Collectors.toList());
        return nomes;
    }

    public List<Documento> listarPorUsuario(Long usuarioId) {
        return documentoRepository.findByUsuarioId(usuarioId);
    }

    public List<Documento> listarPorGestor(Long gestorId) {
        return documentoRepository.findByGestorId(gestorId);
    }

    public Resource prepararDownload(Long documentoId) throws FileNotFoundException {
        Documento doc = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new FileNotFoundException("não encontrado"));

        Path caminho = Paths.get(doc.getCaminho());
        Resource arquivo = new FileSystemResource(caminho.toFile());

        if (!arquivo.exists()) throw new FileNotFoundException(("não encontrado"));
        return arquivo;
    }

    public Documento atualizar(Documento documento) {
        return documentoRepository.save(documento);
    }

    public Documento buscarPorId(long id){
        return documentoRepository.findById(id).orElseThrow();
    }

    public void deletar(Long id) {
        documentoRepository.deleteById(id);
    }
}



