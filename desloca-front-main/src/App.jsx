import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";

// pags e layout
import Layout from "./components/Layout/Layout";
import Informacoes from "./pages/Informacoes/Informacoes";
import Perfil from "./pages/Perfil/Perfil";
import Documentos from "./pages/Documentos/Documentos";
import Despesas from "./pages/Despesas/Despesas";
import Viagens from "./pages/Viagens/Viagens";
import Inicio from "./pages/Inicio/Inicio";
import LandingPage from "./pages/LandingPage/LandingPage";
import Login from "./pages/Login/Login";
import Reembolso from "./pages/Reembolso/Reembolso";
import Dashboard from "./pages/Dashboard/Dashboard";
import Usuarios from "./pages/Usuarios/Usuarios";
import UsuarioDetalhe from "./pages/Usuarios/UsuarioDetalhe";

// protege as rotas
const PrivRote = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);

  // enquanto o React lê o localStorage para saber se tem token, seguramos a tela
  if (loading) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", marginTop: "20vh" }}
      >
        Carregando sistema...
      </div>
    );
  }

  // tem credencial => mostra a página (children). se não tem, chuta pro /login
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- PÚBLICO --- */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        {/* --- PRIVADO (SISTEMA) --- */}
        <Route element={<Layout />}>
          <Route
            path="/inicio"
            element={
              <PrivRote>
                <Inicio />
              </PrivRote>
            }
          />

          <Route
            path="/dashboard"
            element={
              <PrivRote>
                <Dashboard />
              </PrivRote>
            }
          />
          <Route
            path="/viagens"
            element={
              <PrivRote>
                <Viagens />
              </PrivRote>
            }
          />

          <Route
            path="/despesas"
            element={
              <PrivRote>
                <Despesas />
              </PrivRote>
            }
          />
          <Route
            path="/documentos"
            element={
              <PrivRote>
                <Documentos />
              </PrivRote>
            }
          />

          <Route
            path="/perfil"
            element={
              <PrivRote>
                <Perfil />
              </PrivRote>
            }
          />
          <Route
            path="/reembolsos"
            element={
              <PrivRote>
                <Reembolso />
              </PrivRote>
            }
          />

          <Route
            path="/usuarios"
            element={
              <PrivRote>
                <Usuarios />
              </PrivRote>
            }
          />
          <Route
            path="/usuarios/:id"
            element={
              <PrivRote>
                <UsuarioDetalhe />
              </PrivRote>
            }
          />
        </Route>
        {/* não possui sidebar */}
        <Route
          path="/informacoes"
          element={
            <PrivRote>
              <Informacoes />
            </PrivRote>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
