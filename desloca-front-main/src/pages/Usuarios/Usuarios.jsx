import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Tabela from "../../components/Tabela/Tabela";
import Modal from "../../components/UI/Modal";
import Button from "../../components/UI/Button";
import Input from "../../components/UI/Input";
import Select from "../../components/UI/Select";
import Badge from "../../components/UI/Badge";
import "./Usuarios.css";
import { api, getUserId } from "../../services/api";

const roleParaLabel = (role) => {
  if (!role) return "-";
  const mapa = {
    ADMIN: "Administrador",
    GESTOR: "Gestor",
    COLABORADOR: "Colaborador",
  };
  return mapa[role.toUpperCase()] || role;
};

const Usuarios = () => {
  const userRole = localStorage.getItem("userRole") || "gestor";
  const isAdmin = userRole === "admin";
  const userId = getUserId();
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [gestores, setGestores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idParaExcluir, setIdParaExcluir] = useState(null);

  const estadoInicialForm = {
    id: null,
    nome: "",
    email: "",
    username: "",
    senha: "",
    nivel: "",
    telefone: "",
    dataNascimento: "",
    cargo: "",
    status: "ATIVO",
    gestorId: "",
  };
  const [formData, setFormData] = useState(estadoInicialForm);

  const colunasUsuarios = [
    { key: "id", label: "ID" },
    { key: "nome", label: "Nome" },
    { key: "email", label: "E-mail" },
    { key: "nivel", label: "Perfil" },
    { key: "status", label: "Status" },
  ];

  const carregarUsuarios = async () => {
    try {
      let endpoint;
      if (isAdmin) endpoint = "/api/usuarios";
      else endpoint = `/api/usuarios/gestor/${userId}/subordinados`;
      const data = await api(endpoint);
      setUsuarios(data || []);
    } catch (err) {
      console.error("Erro ao carregar usuários:", err);
    } finally {
      setLoading(false);
    }
  };

  const carregarGestores = async () => {
    try {
      // Busca todos os usuários com role GESTOR
      const data = await api("/api/usuarios");
      const apenasGestores = data.filter((u) => u.role === "GESTOR") || [];
      setGestores(apenasGestores);
    } catch (err) {
      console.error("Erro ao carregar gestores:", err);
    }
  };

  useEffect(() => {
    carregarUsuarios();
    carregarGestores();
  }, []);

  const limparFormulario = () => setFormData(estadoInicialForm);

  const handleSalvarUsuario = async () => {
    try {
      if (formData.id) {
        await api(`/api/usuarios/update/${formData.id}`, {
          method: "PUT",
          body: JSON.stringify({
            nome: formData.nome,
            cargo: formData.cargo,
            telefone: formData.telefone,
            endereco: "",
          }),
        });
      } else {
        await api("/api/usuarios", {
          method: "POST",
          body: JSON.stringify({
            nome: formData.nome,
            username: formData.username,
            email: formData.email,
            senha: formData.senha,
            telefone: formData.telefone,
            cargo: formData.cargo,
            dataNascimento: formData.dataNascimento || null,
            endereco: "",
            role: formData.nivel ? formData.nivel.toUpperCase() : "COLABORADOR",
            gestorId: formData.gestorId ? Number(formData.gestorId) : null,
          }),
        });
      }
      await carregarUsuarios();
    } catch (err) {
      console.error("Erro ao salvar usuário:", err);
      alert("Erro ao salvar usuário.");
    }
    setIsModalOpen(false);
    limparFormulario();
  };

  const handleAbrirEdicao = (u) => {
    setFormData({
      id: u.id,
      nome: u.nome,
      email: u.email,
      username: u.username || "",
      senha: "",
      nivel: u.role || "",
      telefone: u.telefone || "",
      dataNascimento: u.dataNascimento || "",
      cargo: u.cargo || "",
      status: u.status || "ATIVO",
    });
    setIsModalOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api(`/api/usuarios/${idParaExcluir}`, { method: "DELETE" });
      setUsuarios((prev) => prev.filter((u) => u.id !== idParaExcluir));
    } catch (err) {
      console.error("Erro ao excluir usuário:", err);
      alert("Erro ao excluir usuário.");
    }
    setIdParaExcluir(null);
  };

  const renderAcoes = (linha) => {
    const u = usuarios.find((u) => u.id === linha.id);
    return (
      <div className="acoes-usuarios">
        <button
          className="btn-acao view"
          title="Visualizar Perfil"
          onClick={() => navigate(`/usuarios/${u.id}`)}
        >
          <span className="material-symbols-outlined">person</span>
        </button>
        {isAdmin && (
          <>
            <button
              className="btn-acao edit"
              title="Editar Usuário"
              onClick={() => handleAbrirEdicao(u)}
            >
              <span className="material-symbols-outlined">edit</span>
            </button>
            <button
              className="btn-acao delete"
              title="Excluir Usuário"
              onClick={() => setIdParaExcluir(u.id)}
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          </>
        )}
      </div>
    );
  };

  const dadosFormatados = usuarios.map((u) => ({
    ...u,
    nivel: roleParaLabel(u.role),
    status: <Badge status="ATIVO" />,
  }));

  if (loading) {
    return (
      <div className="page-container">
        <p style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
          Carregando usuários...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Gerenciamento de Usuários</h1>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => {
              limparFormulario();
              setIsModalOpen(true);
            }}
          >
            + Novo Usuário
          </Button>
        )}
      </header>

      <Tabela
        colunas={colunasUsuarios}
        dados={dadosFormatados}
        renderAcoes={renderAcoes}
      />

      {isAdmin && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            limparFormulario();
          }}
          title={formData.id ? "Editar Usuário" : "Novo Usuário"}
        >
          <form className="modal-form" onSubmit={(e) => e.preventDefault()}>
            <Input
              label="Nome Completo*"
              placeholder="Ex: João da Silva"
              value={formData.nome}
              onChange={(e) =>
                setFormData({ ...formData, nome: e.target.value })
              }
            />
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <Input
                label="E-mail*"
                type="email"
                placeholder="joao@empresa.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
              <Input
                label="Telefone"
                placeholder="(11) 99999-9999"
                value={formData.telefone}
                onChange={(e) =>
                  setFormData({ ...formData, telefone: e.target.value })
                }
              />
            </div>
            {!formData.id && (
              <div
                style={{ display: "flex", gap: "12px", marginBottom: "16px" }}
              >
                <Input
                  label="Username*"
                  placeholder="Ex: joaosilva"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                />
                <Input
                  label="Senha*"
                  type="password"
                  placeholder="Senha de acesso"
                  value={formData.senha}
                  onChange={(e) =>
                    setFormData({ ...formData, senha: e.target.value })
                  }
                />
              </div>
            )}
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <Input
                label="Cargo"
                placeholder="Ex: Analista de Dados"
                value={formData.cargo}
                onChange={(e) =>
                  setFormData({ ...formData, cargo: e.target.value })
                }
              />
              {!formData.id && (
                <Input
                  label="Data de Nascimento"
                  type="date"
                  value={formData.dataNascimento}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      dataNascimento: e.target.value,
                    })
                  }
                />
              )}
            </div>

            <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
              {!formData.id && (
                <Select
                  label="Perfil de Acesso*"
                  value={formData.nivel}
                  onChange={(e) =>
                    setFormData({ ...formData, nivel: e.target.value })
                  }
                  style={{ flexGrow: 1, marginBottom: 0 }}
                >
                  <option value="">Selecione...</option>
                  <option value="COLABORADOR">Colaborador</option>
                  <option value="GESTOR">Gestor</option>
                  <option value="ADMIN">Administrador</option>
                </Select>
              )}
              {!formData.id && formData.nivel === "COLABORADOR" && (
                <Select
                  label="Gestor Responsável*"
                  value={formData.gestorId}
                  onChange={(e) =>
                    setFormData({ ...formData, gestorId: e.target.value })
                  }
                  style={{ flexGrow: 1, marginBottom: 0 }}
                >
                  <option value="">Selecione...</option>
                  {gestores.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nome}
                    </option>
                  ))}
                </Select>
              )}
            </div>

            <div className="modal-actions-center">
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button variant="primary" onClick={handleSalvarUsuario}>
                {formData.id ? "Salvar Alterações" : "Criar Usuário"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {isAdmin && (
        <Modal
          isOpen={!!idParaExcluir}
          onClose={() => setIdParaExcluir(null)}
          title="Excluir usuário?"
        >
          <p style={{ marginBottom: "20px" }}>
            Tem certeza? O acesso deste usuário ao sistema será revogado
            imediatamente.
          </p>
          <div className="modal-actions-center">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIdParaExcluir(null)}
            >
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmarExclusao}>
              Excluir Usuário
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Usuarios;
