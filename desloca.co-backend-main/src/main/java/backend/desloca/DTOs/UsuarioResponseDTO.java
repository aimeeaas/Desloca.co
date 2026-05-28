package backend.desloca.DTOs;

import backend.desloca.Models.Enums.UsuarioRole;

public record UsuarioResponseDTO(
        Long id,
        String nome,
        String username,
        String email,
        UsuarioRole role,
        String telefone,
        String cargo,
        String dataNascimento,
        String endereco,
        String gestor,
        Long gestorId
) {}