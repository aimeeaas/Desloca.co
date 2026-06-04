import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Button from "../../components/UI/Button";
import Badge from "../../components/UI/Badge";
import Input from "../../components/UI/Input";
import Select from "../../components/UI/Select";
import Modal from "../../components/UI/Modal";
import "../../pages/Perfil/Perfil.css";
import "./UsuarioDetalhe.css";
import { api } from "../../services/api";
import { getUserId } from "../../services/api";

const formatarData = (isoStr) => {
  if (!isoStr) return "-";
  const [datePart] = String(isoStr).split("T");
  const [ano, mes, dia] = datePart.split("-");
  return dia ? `${dia}/${mes}/${ano}` : isoStr;
};

const roleParaLabel = (role) => {
  const mapa = { ADMIN: "Administrador", GESTOR: "Gestor", COLABORADOR: "Colaborador" };
  return mapa[(role || "").toUpperCase()] || role || "-";
};

const tiposDocumento = [
  "Documento de IdentificaÃ§Ã£o (RG, CIN, CNH, RNE/RNM)",
  "Passaporte",
  "Visto",
  "Comprovante de VacinaÃ§Ã£o",
  "Passagem (bilhete aÃ©reo ou rodoviÃ¡rio)",
  "Seguro Viagem (se fornecido pela empresa)",
];

const documentosObrigatorios = [
  "Documento de IdentificaÃ§Ã£o (RG, CIN, CNH, RNE/RNM)",
  "Passaporte",
  "Comprovante de VacinaÃ§Ã£o",
  "Passagem (bilhete aÃ©reo ou rodoviÃ¡rio)",
];

const mascaraData = (valor) => {
  let v = valor.replace(/\D/g, "");
  if (v.length > 8) v = v.slice(0, 8);
  if (v.length >= 5) return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
  if (v.length >= 3) return `${v.slice(0, 2)}/${v.slice(2)}`;
  return v;
};

const UsuarioDetalhe = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const userRole = localStorage.getItem("userRole") || "gestor";
  const isAdmin = userRole === "admin";
  const hasDocumentUpload = userRole === "admin" || userRole === "gestor";
  const fileInputRef = useRef(null);

  const [usuario, setUsuario] = useState(null);
  const [proximaViagem, setProximaViagem] = useState(null);
  const [documentos, setDocumentos] = useState([]);
  const [viagensUsuario, setViagensUsuario] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isModalDocumentoOpen, setIsModalDocumentoOpen] = useState(false);
  const [arquivoDocumento, setArquivoDocumento] = useState(null);
  const [tipoDocumento, setTipoDocumento] = useState("");
  const [vencimentoDocumento, setVencimentoDocumento] = useState("");

  useEffect(() => {
    const fetchDados = async () => {
      try {
        const [userData, viagemData] = await Promise.allSettled([
          api(`/api/usuarios/${id}`),
          api(`/api/viagens/proxima/${id}`),
        ]);
        if (userData.status === "fulfilled") setUsuario(userData.value);
        if (viagemData.status === "fulfilled") setProximaViagem(viagemData.value);
        // documentos e todas as viagens do usuário (para gestores/admin alterarem status)
        try {
          const [docs, viagens] = await Promise.all([
            api(`/api/documentos/meus/${id}`),
            api(`/api/viagens/usuario/${id}`),
          ]);
          setDocumentos(docs || []);
          setViagensUsuario(viagens || []);
        } catch (e) {
          console.error("Erro ao carregar documentos/viagens do usuário:", e);
        }
      } catch (err) {
        console.error("Erro ao carregar detalhes:", err);
      }
    };
    fetchDados();
  }, [id]);

  const toggleEditMode = async () => {
    if (isEditing && usuario) {
      try {
        await api(`/api/usuarios/update/${id}`, {
          method: "PUT",
          body: JSON.stringify({
            nome: usuario.nome,
            cargo: usuario.cargo,
            telefone: usuario.telefone,
            endereco: usuario.endereco || "",
          }),
        });
      } catch (err) {
        console.error("Erro ao salvar:", err);
        alert("Erro ao salvar informações.");
      }
    }
    setIsEditing(!isEditing);
  };

  const fecharModalDocumento = () => {
    setIsModalDocumentoOpen(false);
    setArquivoDocumento(null);
    setTipoDocumento("");
    setVencimentoDocumento("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownloadDocumento = async (docId, nomeArquivo) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const resp = await fetch(`http://localhost:8080/api/documentos/download/${docId}`, {
        headers,
      });
      if (!resp.ok) throw new Error("Falha no download");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo || `documento_${docId}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Erro ao baixar documento:", err);
      alert("Erro ao baixar documento.");
    }
  };


  if (!usuario) {
    return (
      <div className="page-container">
        <p style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
          Carregando perfil...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="profile-page-header">
        <button
          className="btn-voltar-inline"
          onClick={() => navigate("/usuarios")}
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1>Ficha do Usuário</h1>
      </header>

      <div className="perfil-content">
        <section className="perfil-main">
          <div
            className="perfil-card user-intro"
            style={{ display: "flex", gap: "32px", alignItems: "center" }}
          >
            <div className="avatar-wrapper" style={{ flexShrink: 0 }}>
              <div className="avatar-circle">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "50px", color: "#ccc" }}
                >
                  account_circle
                </span>
              </div>
            </div>

            <div style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "24px",
                  color: "var(--color-secondary-dark)",
                }}
              >
                {usuario.nome}
              </h2>

              <hr
                className="card-divider-short"
                style={{ margin: "12px 0 16px 0" }}
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <Badge status="ATIVO" />
                  <p
                    style={{
                      margin: 0,
                      fontSize: "16px",
                      color: "var(--color-secondary-dark)",
                    }}
                  >
                    {roleParaLabel(usuario.role)}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                    textAlign: "right",
                  }}
                >
                  <span style={{ fontSize: "13px", color: "var(--color-gray)" }}>
                    ID de registro
                  </span>
                  <span
                    style={{
                      fontSize: "18px",
                      color: "var(--color-primary)",
                      fontWeight: "bold",
                    }}
                  >
                    #{usuario.id}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="perfil-card">
            <h3 className="section-title">Informações pessoais</h3>
            <hr className="card-divider" />
            <div className="info-grid">
              <div className="info-field">
                {isEditing && isAdmin ? (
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
                  <label>Perfil</label>
                  <p>{roleParaLabel(usuario.role)}</p>
                </>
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
                    value={usuario.telefone || ""}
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
                    value={usuario.cargo || ""}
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
          {usuario.gestor && (
            <div className="side-card dark-card">
              <h3>Gestor</h3>
              <hr className="card-divider dark-divider" />
              <p>{usuario.gestor}</p>
            </div>
          )}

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

          {isAdmin && (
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsuarioDetalhe;
