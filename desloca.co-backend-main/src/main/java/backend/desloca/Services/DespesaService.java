package backend.desloca.Services;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import backend.desloca.Models.Despesa;
import backend.desloca.Models.Enums.StatusReembolso;
import backend.desloca.Models.Usuario;
import backend.desloca.Models.Viagem;
import backend.desloca.Repositories.DespesaRepository;

@Service
public class DespesaService {

    private final Path caminhoRaiz = Paths.get(System.getProperty("user.dir"), "src", "main", "resources", "uploads", "comprovantes");

    @Autowired
    private DespesaRepository despesaRepository;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private ViagemService viagemService;

    @Transactional
    public Despesa salvar(Despesa despesa, Long usuarioId, Long viagemId) {
        Usuario u = usuarioService.buscarPorId(usuarioId).orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        Viagem v = viagemService.buscarPorId(viagemId);
        if (!v.getUsuarios().contains(u)) {
            throw new RuntimeException("Usuário não pertence à viagem");
        }
        despesa.setUsuario(u);
        despesa.setViagem(v);
        despesa.setStatusReembolso(StatusReembolso.PENDENTE);
        return despesaRepository.save(despesa);
    }

    @Transactional
    public void validarUsuarioNaViagem(Long usuarioId, Long viagemId) {
        Usuario u = usuarioService.buscarPorId(usuarioId).orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        Viagem v = viagemService.buscarPorId(viagemId);
        if (!v.getUsuarios().contains(u)) {
            throw new RuntimeException("Usuário não pertence à viagem");
        }
    }

    public List<Despesa> listarTodas() {
        return despesaRepository.findAll();
    }

    public List<Despesa> listarPorUsuario(Long usuarioId) {
        return despesaRepository.findByUsuarioId(usuarioId);
    }

    public List<Despesa> listarPorViagemEUsuario(Long viagemId, Long usuarioId) {
        return despesaRepository.findByViagemAndUsuario(usuarioId, viagemId);

    }

    public List<Despesa> listarPorGestor(Long gestorId) {
        return despesaRepository.findByGestorId(gestorId);
    }

    public List<Despesa> listarPorViagem(Long viagemId) {
        return despesaRepository.findByViagem(viagemId);
    }

    public List<Despesa> buscarPorStatus(StatusReembolso status) {
        return despesaRepository.findByStatus(status);
    }

    public Despesa buscarPorId(Long id) {
        return despesaRepository.findById(id).orElseThrow();
    }

    public Despesa atualizar(Long id, Despesa despesaAtualizada) {
        return despesaRepository.findById(id)
                .map(despesa -> {
                    despesa.setDescricao(despesaAtualizada.getDescricao());
                    despesa.setValor(despesaAtualizada.getValor());
                    despesa.setDataDespesa(despesaAtualizada.getDataDespesa());
                    despesa.setCategoria(despesaAtualizada.getCategoria());
                    despesa.setMoeda(despesaAtualizada.getMoeda());
                    return despesaRepository.save(despesa);
                })
                .orElseThrow(() -> new RuntimeException("Despesa não encontrada!"));
    }

    public Despesa atualizarSemComprovante(Despesa despesa) {
        return despesaRepository.save(despesa);
    }

    public void deletar(Long id) {
        despesaRepository.deleteById(id);
    }

    public void aprovarOuRejeitarReembolso(Long id, String novoStatus) {
        Despesa despesa = despesaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Despesa não encontrado!"));

        StatusReembolso status = StatusReembolso.valueOf(novoStatus.toUpperCase());
        despesa.setStatusReembolso(status);
        despesaRepository.save(despesa);
    }

    // o quanto um funcionário gastou em uma viagem
    public BigDecimal calcularTotalPorFuncionarioEViagem(Long usuarioId, Long viagemId) {
        List<Despesa> despesas = despesaRepository.findByViagemAndUsuario(usuarioId, viagemId);
        BigDecimal gasto = despesas.stream()
                .map(Despesa::getValor)
                .reduce(BigDecimal.ZERO, (a, b) -> a.add(b));
        return gasto;
    }

    public String salvarArquivoFisico(MultipartFile arquivo, Long usuarioId ) throws IOException {
        // List<String> permitidos = List.of(
        //         "application/pdf",
        //         "image/png",
        //         "image/jpeg"
        // );

        // if (!permitidos.contains(arquivo.getContentType())) {
        //     throw new RuntimeException("Tipo de arquivo não permitido");
        // }

        Path pastaUsuario = caminhoRaiz.resolve(Long.toString(usuarioId));
        if (!Files.exists(pastaUsuario)) Files.createDirectories(pastaUsuario);

        String nomeOriginal = Paths.get(arquivo.getOriginalFilename() == null ? "file" : arquivo.getOriginalFilename())
                .getFileName()
                .toString();
        String nomeFinal = UUID.randomUUID() + "_" + nomeOriginal;
        Path destino = pastaUsuario.resolve(nomeFinal);

        // Files.copy(arquivo.getInputStream(), destino, StandardCopyOption.REPLACE_EXISTING);
        java.nio.file.Files.write(destino, arquivo.getBytes());
        return destino.toString();
    }

    public Resource prepararDownload(Long despesaId) throws FileNotFoundException {
        Despesa despesa = despesaRepository.findById(despesaId)
                .orElseThrow(() -> new FileNotFoundException("Despesa não encontrada"));

        Path caminho = Paths.get(despesa.getComprovante());
        Resource arquivo = new FileSystemResource(caminho.toFile());

        if (!arquivo.exists()) {
            throw new FileNotFoundException("Arquivo não encontrado");
        }
        return arquivo;
    }
}
