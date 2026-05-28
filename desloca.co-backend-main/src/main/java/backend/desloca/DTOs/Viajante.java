package backend.desloca.DTOs;

public record Viajante(
        Long usuarioId,
        String nome,
        Long totalViagens
) {}