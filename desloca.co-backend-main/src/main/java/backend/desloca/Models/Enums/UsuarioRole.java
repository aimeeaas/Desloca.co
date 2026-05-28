package backend.desloca.Models.Enums;

public enum UsuarioRole {
    ADMIN("admin"),
    GESTOR("gestor"),
    COLABORADOR("colaborador");

    private String role;

    UsuarioRole(String role){this.role = role;}

    public String getRole(){return role;}

}
