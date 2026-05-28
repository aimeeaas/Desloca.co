package backend.desloca.DTOs;

import java.time.LocalDate;
import backend.desloca.Models.Enums.UsuarioRole;

public record UsuarioCriarDTO(
    String nome,
    String username,
    String email,
    String senha,
    String telefone,
    String cargo,
    String endereco,
    LocalDate dataNascimento,
    UsuarioRole role,
    Long gestorId
) {}