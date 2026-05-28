package backend.desloca.DTOs;
import java.time.LocalDate;

public record MeuPerfilResponseDTO(
    Long id,
    String nome,
    String username,
    String email,
    String telefone,
    LocalDate dataNascimento,
    String endereco,
    String papel,
    String nomeGerente,
    String emailGerente,
    Long totalViagensParticipadas,
    Long totalViagensResponsavel,
    Long totalSubordinados
) {}