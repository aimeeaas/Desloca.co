package backend.desloca;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import backend.desloca.Models.Despesa;
import backend.desloca.Models.Documento;
import backend.desloca.Models.Enums.CategoriaDespesa;
import backend.desloca.Models.Enums.StatusReembolso;
import backend.desloca.Models.Enums.StatusViagem;
import backend.desloca.Models.Enums.UsuarioRole;
import backend.desloca.Models.Usuario;
import backend.desloca.Models.Viagem;
import backend.desloca.Repositories.DespesaRepository;
import backend.desloca.Repositories.DocumentoRepository;
import backend.desloca.Repositories.UsuarioRepository;
import backend.desloca.Repositories.ViagemRepository;

@Component
public class Seed implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ViagemRepository viagemRepository;

    @Autowired
    private DocumentoRepository documentoRepository;

    @Autowired
    private DespesaRepository despesaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (usuarioRepository.count() == 0) {
            System.out.println("PRIMEIRO USUÁRIO...");

            Usuario admin = new Usuario();
            admin.setEmail("maria@desloca.com");
            admin.setTelefone("1234456");
            admin.setCargo("Gerente Administrativo");
            admin.setDataNascimento(LocalDate.of(2005, 11, 9));
            admin.setEndereco("Rua Cidade País");
            admin.setUsername("admin");
            admin.setSenha(passwordEncoder.encode("123"));
            admin.setRole(UsuarioRole.ADMIN);
            admin.setNome("Maria Martins");
            usuarioRepository.save(admin);

            System.out.println("CADASTRADO");

            Usuario gestor = new Usuario();
            gestor.setEmail("mariana@desloca.com");
            gestor.setTelefone("11977776666");
            gestor.setCargo("Gerente de Projetos");
            gestor.setDataNascimento(LocalDate.of(1990, 8, 22));
            gestor.setEndereco("Rua Augusta, 500 - São Paulo, SP");
            gestor.setUsername("mariana");
            gestor.setSenha(passwordEncoder.encode("123"));
            gestor.setRole(UsuarioRole.GESTOR);
            gestor.setNome("Mariana Souza");
            usuarioRepository.save(gestor);

            Usuario gestor2 = new Usuario();
            gestor2.setEmail("monica@desloca.com");
            gestor2.setTelefone("11977776666");
            gestor2.setCargo("Gerente de Projetos");
            gestor2.setDataNascimento(LocalDate.of(1990, 8, 22));
            gestor2.setEndereco("Rua das Pedras, 123 - São Paulo, SP");
            gestor2.setUsername("monica");
            gestor2.setSenha(passwordEncoder.encode("123"));
            gestor2.setRole(UsuarioRole.GESTOR);
            gestor2.setNome("Monica Lopes");
            usuarioRepository.save(gestor2);

            //   2. Colaborador 1 (João - Vinculado à Mariana)
            Usuario dev1 = new Usuario();
            dev1.setEmail("joao@desloca.com");
            dev1.setTelefone("11966665555");
            dev1.setCargo("Desenvolvedor Backend");
            dev1.setDataNascimento(LocalDate.of(1998, 5, 15));
            dev1.setEndereco("Rua dos Pinheiros, 120 - São Paulo, SP");
            dev1.setUsername("joao");
            dev1.setSenha(passwordEncoder.encode("123"));
            dev1.setRole(UsuarioRole.COLABORADOR);
            dev1.setNome("João Silva");
            dev1.setGestor(gestor); // Relacionando o Gestor
            usuarioRepository.save(dev1);

            // 3. Colaborador 2 (Beatriz - Vinculada à Mariana)
            Usuario designer = new Usuario();
            designer.setEmail("beatriz@desloca.com");
            designer.setTelefone("11955554444");
            designer.setCargo("Designer de Interface");
            designer.setDataNascimento(LocalDate.of(2000, 11, 2));
            designer.setEndereco("Alameda Lorena, 300 - São Paulo, SP");
            designer.setUsername("beatriz");
            designer.setSenha(passwordEncoder.encode("123"));
            designer.setRole(UsuarioRole.COLABORADOR);
            designer.setNome("Beatriz Cruz");
            designer.setGestor(gestor); // Relacionando o Gestor
            usuarioRepository.save(designer);

            Usuario subordinado2 = new Usuario();
            subordinado2.setEmail("pedro@desloca.com");
            subordinado2.setTelefone("11955554444");
            subordinado2.setCargo("QA");
            subordinado2.setDataNascimento(LocalDate.of(2000, 11, 2));
            subordinado2.setEndereco("Rua Sonhos, 300 - São Paulo, SP");
            subordinado2.setUsername("pedro");
            subordinado2.setSenha(passwordEncoder.encode("123"));
            subordinado2.setRole(UsuarioRole.COLABORADOR);
            subordinado2.setNome("Pedro Alves");
            subordinado2.setGestor(gestor2); // Relacionando o Gestor
            usuarioRepository.save(subordinado2);

        Viagem viagem1 = new Viagem();
        viagem1.setDataInicio(LocalDateTime.of(2026, 6, 10, 8, 0));
        viagem1.setDataFim(LocalDateTime.of(2026, 6, 15, 18, 0));
        viagem1.setDestino("Rio de Janeiro - RJ");
        viagem1.setPoliticasViagem("Reembolso de alimentação até R$80/dia. Permitido Uber categoria X.");
        viagem1.setStatus(StatusViagem.EM_ANDAMENTO);
        viagem1.setUsuarioResponsavel(gestor); // Mariana é a responsável
        viagem1.setUsuarios(new ArrayList<>(List.of(dev1))); // João vai junto
        viagemRepository.save(viagem1);

        Viagem viagem2 = new Viagem();
        viagem2.setDataInicio(LocalDateTime.of(2026, 7, 20, 9, 0));
        viagem2.setDataFim(LocalDateTime.of(2026, 7, 23, 17, 0));
        viagem2.setDestino("Florianópolis - SC");
        viagem2.setPoliticasViagem("Foco em auditoria de acessibilidade digital das interfaces sob as diretrizes WCAG.");
        viagem2.setStatus(StatusViagem.ADIADA);
        viagem2.setUsuarioResponsavel(gestor); // Mariana é a responsável
        viagem2.setUsuarios(new ArrayList<>(List.of(designer))); // Beatriz vai junto
        viagemRepository.save(viagem2);

        Viagem viagem3 = new Viagem();
        viagem3.setDataInicio(LocalDateTime.of(2026, 8, 5, 10, 0));
        viagem3.setDataFim(LocalDateTime.of(2026, 8, 7, 16, 0));
        viagem3.setDestino("Brasília - DF");
        viagem3.setPoliticasViagem("Reunião estratégica de orçamento do sistema Desloca.");
        viagem3.setStatus(StatusViagem.EM_ANDAMENTO);
        viagem3.setUsuarioResponsavel(gestor2); // Monica é a responsável
        viagem3.setUsuarios(new ArrayList<>(List.of(subordinado2))); // Pedro vai junto
        viagemRepository.save(viagem3);


        List<Despesa> despesas = new ArrayList<>();

        despesas.add(criarDespesa("Almoço de chegada no RJ", new BigDecimal("65.50"), LocalDateTime.of(2026, 6, 10, 13, 30), CategoriaDespesa.ALIMENTACAO, dev1, viagem1));
            despesas.add(criarDespesa("Uber do Aeroporto para Hotel", new BigDecimal("45.00"), LocalDateTime.of(2026, 6, 10, 10, 15), CategoriaDespesa.SAUDE, dev1, viagem1));
            despesas.add(criarDespesa("Estacionamento durante palestra", new BigDecimal("110.00"), LocalDateTime.of(2026, 6, 11, 20, 0), CategoriaDespesa.ESTACIONAMENTO, dev1, viagem1));
            despesas.add(criarDespesa("Diárias de Hotel RJ ", new BigDecimal("850.00"), LocalDateTime.of(2026, 6, 15, 8, 0), CategoriaDespesa.HOSPEDAGEM, dev1, viagem1));

            // Despesas da Viagem 2 (Florianópolis - WCAG)
            despesas.add(criarDespesa("Passagem Aérea SP-FLN", new BigDecimal("650.00"), LocalDateTime.of(2026, 7, 1, 14, 0), CategoriaDespesa.TRANSPORTE, designer, viagem2));
            despesas.add(criarDespesa("Deslocamento ao aeroporto", new BigDecimal("300.00"), LocalDateTime.of(2026, 7, 15, 9, 0), CategoriaDespesa.TRANSPORTE, designer, viagem2));
            despesas.add(criarDespesa("Livro: Diretrizes e-MAG", new BigDecimal("85.90"), LocalDateTime.of(2026, 7, 21, 15, 30), CategoriaDespesa.ALIMENTACAO, designer, viagem2));

            // Despesas da Viagem 3 (Brasília)
            despesas.add(criarDespesa("Internet para viagem", new BigDecimal("55.00"), LocalDateTime.of(2026, 8, 5, 9, 30), CategoriaDespesa.INTERNET, subordinado2, viagem3));
            despesas.add(criarDespesa("Almoço durante viagem", new BigDecimal("150.00"), LocalDateTime.of(2026, 8, 6, 13, 0), CategoriaDespesa.ALIMENTACAO, subordinado2, viagem3));
            despesas.add(criarDespesa("Hospedagem em Brasília", new BigDecimal("1200.00"), LocalDateTime.of(2026, 8, 7, 10, 0), CategoriaDespesa.HOSPEDAGEM, subordinado2, viagem3));
            despesaRepository.saveAll(despesas);

            System.out.println("GERANDO DOCUMENTOS...");
            
            Documento doc1 = new Documento();
            doc1.setVencimento(LocalDate.of(2030, 12, 31));
            doc1.setEhObrigatorio(true);
            doc1.setTipoDocumento("Passaporte");
            doc1.setNomeArquivoOriginal("passaporte_joao.pdf");
            doc1.setTipoArquivo("application/pdf");
            doc1.setDataUpload(LocalDateTime.now());
            doc1.setUsuario(dev1);
            doc1.setCaminho("teste");
            doc1.setStatus("Válido");
            doc1.setNomeArquivo("nomeArquivo");
            documentoRepository.save(doc1);

            Documento doc2 = new Documento();
            doc2.setVencimento(LocalDate.of(2028, 5, 20));
            doc2.setEhObrigatorio(true);
            doc2.setTipoDocumento("CNH");
            doc2.setNomeArquivoOriginal("cnh_mariana.jpg");
            doc2.setTipoArquivo("image/jpeg");
            doc2.setDataUpload(LocalDateTime.now());
            doc2.setUsuario(gestor);
            doc2.setCaminho("teste");
            doc2.setStatus("Válido");
            doc2.setNomeArquivo("nomeArquivo");
            documentoRepository.save(doc2);

            Documento doc3 = new Documento();
            doc3.setVencimento(LocalDate.of(2027, 1, 1));
            doc3.setEhObrigatorio(false);
            doc3.setTipoDocumento("Certificado de Vacinação");
            doc3.setNomeArquivoOriginal("vacina_beatriz.pdf");
            doc3.setTipoArquivo("application/pdf");
            doc3.setDataUpload(LocalDateTime.now());
            doc3.setUsuario(designer);
            doc3.setStatus("Válido");
            doc3.setNomeArquivo("nomeArquivo");
            doc3.setCaminho("teste");
            documentoRepository.save(doc3);

            System.out.println("CADASTRADO FINALIZADO COM SUCESSO!");
        }
    }

    private Despesa criarDespesa(String descricao, BigDecimal valor, LocalDateTime data, CategoriaDespesa categoria, Usuario usuario, Viagem viagem) {
        Despesa d = new Despesa();
        d.setDescricao(descricao);
        d.setValor(valor);
        d.setDataDespesa(data);
        d.setMoeda("BRL");
        d.setComprovante("/mock/path/" + descricao.replaceAll("\\s+", "_").toLowerCase() + ".pdf");
        d.setCategoria(categoria);
        d.setUsuario(usuario);
        d.setViagem(viagem);
        d.setStatusReembolso(StatusReembolso.PENDENTE);
        return d;
    }


    }
