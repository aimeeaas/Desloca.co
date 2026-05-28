import { NavLink } from "react-router-dom";
import logo from "../../assets/logo-light.svg";
import "./Sidebar.css";

function Sidebar() {
  const userRole = localStorage.getItem("userRole") || "colaborador";

  // Pegamos os dados do localStorage, ou colocamos algo vazio para não quebrar
  const usuarioLogado = JSON.parse(localStorage.getItem("user")) || {};

  const menuItems = [
    { path: "/inicio", icon: "home", label: "Início", roles: ["colaborador"] },
    {
      path: "/dashboard",
      icon: "dashboard",
      label: "Dashboard",
      roles: ["gestor", "admin"],
    },
    {
      path: "/viagens",
      icon: "calendar_month",
      label: "Viagens",
      roles: ["colaborador", "gestor", "admin"],
    },
    {
      path: "/despesas",
      icon: "payments",
      label: "Despesas",
      roles: ["colaborador"],
    },
    {
      path: "/documentos",
      icon: "description",
      label: "Documentos",
      roles: ["colaborador"],
    },
    {
      path: "/reembolsos",
      icon: "price_check",
      label: "Reembolsos",
      roles: ["gestor", "admin"],
    },
    {
      path: "/usuarios",
      icon: "manage_accounts",
      label: "Usuários",
      roles: ["admin", "gestor"],
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src={logo} alt="logo desloca.co" />
      </div>

      <nav className="sidebar-nav">
        {menuItems
          .filter((item) => item.roles.includes(userRole))
          .map((item) => (
            <NavLink key={item.path} to={item.path} className="nav-link">
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/informacoes" className="nav-link">
          <span className="material-symbols-outlined">info</span>
          <span>Informações</span>
        </NavLink>

        <NavLink
          to="/perfil"
          className="user-profile"
          style={{ textDecoration: "none" }}
        >
          <div className="user-info">
            {/* A ÚNICA ALTERAÇÃO FOI NESTAS DUAS LINHAS: */}
            <strong>{usuarioLogado.nome || "Usuário"}</strong>
            <span>{usuarioLogado.email || "email@desloca.co"}</span>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
