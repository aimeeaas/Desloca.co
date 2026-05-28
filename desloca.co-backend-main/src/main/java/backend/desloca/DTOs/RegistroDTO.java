package backend.desloca.DTOs;

import backend.desloca.Models.Enums.UsuarioRole;

public record RegistroDTO (String username, String senha, UsuarioRole role){
}
