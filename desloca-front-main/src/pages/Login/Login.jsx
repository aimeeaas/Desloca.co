import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import logoLight from "../../assets/logo-light.svg";
import loginIllustration from "../../assets/login-illustration.svg";
import Button from "../../components/UI/Button";
import { AuthContext } from "../../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");

  const handleLoginMock = (e, role) => {
    e.preventDefault();

    // 1. Criamos um usuário falso completo para a nossa "Caixa D'água" aceitar
    const mockUser = {
      nome: "Alice Gandra",
      email: `${role}@desloca.co`,
      role: role.toUpperCase(),
      id: "U-001",
    };

    // 2. Salvamos TUDO que o Leão de Chácara exige no navegador
    localStorage.setItem("user", JSON.stringify(mockUser));
    localStorage.setItem("token", "token-de-emergencia-123");
    localStorage.setItem("userRole", role);

    // 3. Força o recarregamento da página para o Contexto acordar e liberar a catraca!
    if (role === "colaborador") {
      window.location.href = "/inicio";
    } else {
      window.location.href = "/dashboard";
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro("");
    if (!email || !password) {
      setErro("Por favor, preencha todos os campos.");
      return;
    }
    try {
      await login(email, password);

      // Redireciona por role (igual ao mock)
      const role = localStorage.getItem("userRole");
      if (role === "colaborador") {
        navigate("/inicio");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setErro("E-mail ou senha incorretos.");
    }
  };

  return (
    <div className="login-page-container">
      {/* LADO ESQUERDO: Branding e Ilustração */}
      <div className="login-left-panel">
        <div className="login-logo-wrapper">
          <Link to="/">
            <img src={logoLight} alt="Desloca.co" className="login-logo" />
          </Link>
        </div>

        <div className="login-illustration-wrapper">
          <img
            src={loginIllustration}
            alt="Ilustração de planejamento de viagem"
            className="login-illustration"
          />
        </div>
      </div>

      {/* LADO DIREITO: Formulário */}
      <div className="login-right-panel">
        <div className="login-form-box">
          <h1>Entrar</h1>

          <form onSubmit={handleLogin} className="login-form">
            <div className="login-input-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="email@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-custom-input"
              />
            </div>

            <div className="login-input-group">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                placeholder="************"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-custom-input"
              />
            </div>

            <div className="login-forgot-password">
              <a href="#/">Esqueceu a senha?</a>
            </div>

            <div className="login-action-wrapper">
              <Button variant="primary" type="submit">
                Entrar
              </Button>
            </div>

            <div className="login-divider">
              <span>ACESSO RÁPIDO (TESTES)</span>
            </div>

            <div className="mock-login-buttons">
              <Button
                variant="outline"
                type="button" /* <--- Importante */
                onClick={(e) => handleLoginMock(e, "colaborador")}
              >
                Visão Colaborador
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={(e) => handleLoginMock(e, "gestor")}
              >
                Visão Gestor
              </Button>
              <Button
                variant="outline"
                type="button"
                onClick={(e) => handleLoginMock(e, "admin")}
              >
                Visão Admin
              </Button>
            </div>
          </form>
          {erro && (
            <div
              style={{
                color: "#ef4444",
                fontSize: "14px",
                marginBottom: "16px",
                textAlign: "center",
                fontWeight: "500",
              }}
            >
              {erro}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
