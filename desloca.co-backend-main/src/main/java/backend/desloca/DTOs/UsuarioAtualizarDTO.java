package backend.desloca.DTOs;

public record UsuarioAtualizarDTO(
    String nome,
    String telefone,
    String endereco,
    String cargo
) {}
