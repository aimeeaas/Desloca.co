import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import Input from "../../components/UI/Input";
import Modal from "../../components/UI/Modal";
import Button from "../../components/UI/Button";
import "./Perfil.css";
import { api, getUserId } from "../../services/api";

const formatarData = (isoStr) => {
  if (!isoStr) return "-";
  const [datePart] = String(isoStr).split("T");
  const [ano, mes, dia] = datePart.split("-");
  return dia ? `${dia}/${mes}/${ano}` : isoStr;
};

const Perfil = () => {
  const { logout } = useContext(AuthContext);
  const userRole = localStorage.getItem("userRole") || "colaborador";

  const [isEditing, setIsEditing] = useState(false);
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [isModalSenhaOpen, setIsModalSenhaOpen] = useState(false);
  const [isModalLogoutOpen, setIsModalLogoutOpen] = useState(false);
  const [proximaViagem, setProximaViagem] = useState(null);

  const usuarioLogado = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = getUserId();

  const [usuario, setUsuario] = useState({
    id: usuarioLogado.id || "",
    nome: usuarioLogado.nome || "Usuário",
    email: usuarioLogado.email || "",
    cargo: usuarioLogado.cargo || "",
    telefone: usuarioLogado.telefone || "",
    dataNascimento: usuarioLogado.dataNascimento || "",
    endereco: usuarioLogado.endereco || "",
    role: usuarioLogado.role || "",
    gestor: usuarioLogado.gestor || "",
  });

  const [senhas, setSenhas] = useState({ atual: "", nova: "", confirmar: "" });

  useEffect(() => {
    const fetchProximaViagem = async () => {
      try {
        const data = await api(`/api/viagens/proxima/${userId}`);
        setProximaViagem(data);
      } catch {
        setProximaViagem(null);
      }
    };
    fetchProximaViagem();
  }, [userId]);

  const handleFotoUpload = (event) => {
    const file = event.target.files[0];
    if (file) setFotoPerfil(URL.createObjectURL(file));
  };

  const toggleEditMode = async () => {
    if (isEditing) {
      try {
        await api(`/api/usuarios/update/${userId}`, {
          method: "PUT",
          body: JSON.stringify({
            nome: usuario.nome,
            cargo: usuario.cargo,
            telefone: usuario.telefone,
            endereco: usuario.endereco,
          }),
        });
      } catch (err) {
        console.error("Erro ao salvar perfil:", err);
        alert("Erro ao salvar informações.");
      }
    }
    setIsEditing(!isEditing);
  };

  const handleSalvarSenha = (e) => {
    e.preventDefault();
    if (!senhas.atual || !senhas.nova || !senhas.confirmar) {
      alert("Por favor, preencha todos os campos de senha.");
      return;
    }
    if (senhas.nova !== senhas.confirmar) {
      alert("A nova senha e a confirmação não coincidem.");
      return;
    }
    alert("Senha alterada com sucesso!");
    setSenhas({ atual: "", nova: "", confirmar: "" });
    setIsModalSenhaOpen(false);
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Meu perfil</h1>
      </header>

      <div className="perfil-content">
        <section className="perfil-main">
          <div className="perfil-card user-intro">
            <div className="avatar-wrapper">
              <input
                type="file"
                id="upload-foto"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFotoUpload}
              />
              <div className="avatar-circle">
                {fotoPerfil && (
                  <img
                    src={fotoPerfil}
                    alt="Foto de Perfil"
                    className="avatar-img"
                  />
                )}
              </div>
              <button
                className="edit-avatar-btn"
                onClick={() =>
                  document.getElementById("upload-foto").click()
                }
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "16px", color: "#ff6500" }}
                >
                  edit
                </span>
              </button>
            </div>

            <div className="user-name-info">
              <h2>{usuario.nome}</h2>
              <hr className="card-divider" />
              <p>{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</p>
              {usuario.gestor && <p>Gestor: {usuario.gestor}</p>}
            </div>
          </div>

          <div className="perfil-card">
            <h3 className="section-title">Informações pessoais</h3>
            <hr className="card-divider" />
            <div className="info-grid">
              <div className="info-field">
                {isEditing ? (
                  <Input
                    label="Nome"
                    value={usuario.nome}
                    onChange={(e) =>
                      setUsuario({ ...usuario, nome: e.target.value })
                    }
                  />
                ) : (
                  <>
                    <label>Nome</label>
                    <p>{usuario.nome}</p>
                  </>
                )}
              </div>

              <div className="info-field">
                <>
                  <label>Email</label>
                  <p>{usuario.email}</p>
                </>
              </div>

              <div className="info-field">
                {isEditing ? (
                  <Input
                    label="Telefone"
                    value={usuario.telefone}
                    onChange={(e) =>
                      setUsuario({ ...usuario, telefone: e.target.value })
                    }
                  />
                ) : (
                  <>
                    <label>Telefone</label>
                    <p>{usuario.telefone || "-"}</p>
                  </>
                )}
              </div>

              <div className="info-field">
                {isEditing ? (
                  <Input
                    label="Cargo"
                    value={usuario.cargo}
                    onChange={(e) =>
                      setUsuario({ ...usuario, cargo: e.target.value })
                    }
                  />
                ) : (
                  <>
                    <label>Cargo</label>
                    <p>{usuario.cargo || "-"}</p>
                  </>
                )}
              </div>

              <div className="info-field">
                <>
                  <label>Data de Nascimento</label>
                  <p>{formatarData(usuario.dataNascimento)}</p>
                </>
              </div>
            </div>
          </div>

          <div className="perfil-card">
            <h3 className="section-title">Endereço</h3>
            <hr className="card-divider" />
            <div className="info-field">
              {isEditing ? (
                <Input
                  label="Endereço"
                  value={usuario.endereco || ""}
                  onChange={(e) =>
                    setUsuario({ ...usuario, endereco: e.target.value })
                  }
                />
              ) : (
                <>
                  <label>Endereço</label>
                  <p>{usuario.endereco || "-"}</p>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="perfil-aside">
          <div className="side-card light-card trip-card">
            <h3 className="orange-text">Próxima viagem</h3>
            <hr className="card-divider" />
            {proximaViagem ? (
              <>
                <p>{proximaViagem.destino}</p>
                <span>
                  {formatarData(proximaViagem.dataInicio)} -{" "}
                  {formatarData(proximaViagem.dataFim)}
                </span>
              </>
            ) : (
              <p style={{ color: "var(--color-gray)", fontSize: "14px" }}>
                Nenhuma viagem marcada
              </p>
            )}
          </div>

          <div className="side-card light-card actions-card">
            <button
              className="action-btn"
              onClick={toggleEditMode}
              style={{ color: isEditing ? "var(--color-primary)" : "" }}
            >
              {isEditing ? "Salvar informações" : "Editar informações"}
              <span className="material-symbols-outlined">
                {isEditing ? "save" : "edit"}
              </span>
            </button>

            <hr className="card-divider" />

            <button
              className="action-btn"
              onClick={() => setIsModalSenhaOpen(true)}
            >
              Alterar Senha
              <span className="material-symbols-outlined">lock</span>
            </button>

            <hr className="card-divider" />

            <button
              className="action-btn"
              onClick={() => setIsModalLogoutOpen(true)}
              style={{ color: "#ef4444" }}
            >
              Sair da Conta
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalSenhaOpen}
        onClose={() => {
          setIsModalSenhaOpen(false);
          setSenhas({ atual: "", nova: "", confirmar: "" });
        }}
        title="Alterar Senha"
      >
        <form className="modal-form" onSubmit={handleSalvarSenha}>
          <Input
            label="Senha Atual"
            type="password"
            placeholder="Digite sua senha atual"
            value={senhas.atual}
            onChange={(e) => setSenhas({ ...senhas, atual: e.target.value })}
          />
          <Input
            label="Nova Senha"
            type="password"
            placeholder="Digite a nova senha"
            value={senhas.nova}
            onChange={(e) => setSenhas({ ...senhas, nova: e.target.value })}
          />
          <Input
            label="Confirmar Nova Senha"
            type="password"
            placeholder="Confirme a nova senha"
            value={senhas.confirmar}
            onChange={(e) =>
              setSenhas({ ...senhas, confirmar: e.target.value })
            }
          />
          <div className="modal-actions-center" style={{ marginTop: "28px" }}>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setIsModalSenhaOpen(false);
                setSenhas({ atual: "", nova: "", confirmar: "" });
              }}
            >
              Cancelar
            </Button>
            <Button variant="primary" type="submit">
              Confirmar Alteração
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isModalLogoutOpen}
        onClose={() => setIsModalLogoutOpen(false)}
        title="Tem certeza de que deseja sair da sua conta?"
      >
        <div className="modal-actions-center">
          <Button
            variant="outline"
            type="button"
            onClick={() => setIsModalLogoutOpen(false)}
          >
            Cancelar
          </Button>
          <Button variant="danger" type="button" onClick={logout}>
            Sair da Conta
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Perfil;
