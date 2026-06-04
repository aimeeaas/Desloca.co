import React, { useState, useEffect } from "react";
import Tabela from "../../components/Tabela/Tabela";
import Button from "../../components/UI/Button";
import Modal from "../../components/UI/Modal";
import Input from "../../components/UI/Input";
import Select from "../../components/UI/Select";
import Badge from "../../components/UI/Badge";
import "./Viagens.css";
import { api, getUserId } from "../../services/api";

const formatarDataExibicao = (isoStr) => {
  if (!isoStr) return "-";
  const [datePart] = isoStr.split("T");
  const [ano, mes, dia] = datePart.split("-");
  return `${dia}/${mes}/${ano}`;
};

const mascaraData = (valor) => {
  let v = valor.replace(/\D/g, "");
  if (v.length > 8) v = v.slice(0, 8);
  if (v.length >= 5) return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
  if (v.length >= 3) return `${v.slice(0, 2)}/${v.slice(2)}`;
  return v;
};

const formatarDataParaAPI = (dataBr) => {
  if (!dataBr || dataBr.length < 10) return null;
  const [dia, mes, ano] = dataBr.split("/");
  return `${ano}-${mes}-${dia}T00:00:00`;
};

const Viagens = () => {
  const userRole = localStorage.getItem("userRole") || "colaborador";
  const userId = getUserId();
  const hasPrivileges = userRole === "gestor" || userRole === "admin";

  const [viagens, setViagens] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [panelAberto, setPanelAberto] = useState(false);
  const [viagemSelecionada, setViagemSelecionada] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idParaExcluir, setIdParaExcluir] = useState(null);
  const [participanteSelecionado, setParticipanteSelecionado] = useState("");

  const estadoInicialForm = {
    id: null,
    destino: "",
    dataInicio: "",
    dataFim: "",
    responsavelId: null,
    responsavelNome: "",
    participantes: [],
    informacoes: "",
    status: "PLANEJADA",
  };
  const [formData, setFormData] = useState(estadoInicialForm);

  const colunasViagens = [
    { key: "id", label: "ID" },
    { key: "destino", label: "Destino" },
    { key: "dataInicio", label: "Data Início" },
    { key: "dataFim", label: "Data Fim" },
    { key: "usuarioResponsavel", label: "Responsável" },
    { key: "status", label: "Status" },
  ];

  useEffect(() => {
    const carregar = async () => {
      try {
        let endpoint;
        if (userRole === "admin") endpoint = "/api/viagens";
        else if (userRole === "gestor") endpoint = `/api/viagens/gestor/${userId}`;
        else endpoint = `/api/viagens/usuario/${userId}`;

        const [viagensData, usuariosData] = await Promise.all([
          api(endpoint),
          api("/api/usuarios"),
        ]);
        setViagens(viagensData || []);
        setUsuarios(usuariosData || []);
      } catch (err) {
        console.error("Erro ao carregar viagens:", err);
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  const limparFormulario = () => {
    setFormData(estadoInicialForm);
    setParticipanteSelecionado("");
  };

  const handleAddParticipante = () => {
    if (
      participanteSelecionado &&
      !formData.participantes.find((p) => p.id === participanteSelecionado)
    ) {
      const u = usuarios.find((u) => String(u.id) === participanteSelecionado);
      if (u) {
        setFormData({
          ...formData,
          participantes: [...formData.participantes, { id: u.id, nome: u.nome }],
        });
        setParticipanteSelecionado("");
      }
    }
  };

  const handleRemoverParticipante = (partId) => {
    setFormData({
      ...formData,
      participantes: formData.participantes.filter((p) => p.id !== partId),
    });
  };

  const handleSalvarViagem = async () => {
    const responsavelId =
      userRole === "gestor"
        ? Number(userId)
        : formData.responsavelId
          ? formData.responsavelId
          : Number(userId);

    const dadosParaEnviar = {
      destino: formData.destino,
      dataInicio: formatarDataParaAPI(formData.dataInicio),
      dataFim: formatarDataParaAPI(formData.dataFim),
      status: formData.status || "PLANEJADA",
      participantesIds: formData.participantes
        .map((p) => Number(p.id))
        .filter(Boolean),
      politicasViagem: formData.informacoes,
      usuarioResponsavelId: responsavelId,
    };

    try {
      if (formData.id) {
        await api(`/api/viagens/${formData.id}`, {
          method: "PUT",
          body: JSON.stringify(dadosParaEnviar),
        });
      } else {
        await api("/api/viagens", {
          method: "POST",
          body: JSON.stringify(dadosParaEnviar),
        });
      }

      let endpoint;
      if (userRole === "admin") endpoint = "/api/viagens";
      else if (userRole === "gestor") endpoint = `/api/viagens/gestor/${userId}`;
      else endpoint = `/api/viagens/usuario/${userId}`;
      const atualizado = await api(endpoint);
      setViagens(atualizado || []);
    } catch (err) {
      console.error("Erro ao salvar viagem:", err);
      alert("Erro ao salvar viagem.");
    }

    setIsModalOpen(false);
    limparFormulario();
  };

  const handleAbrirEdicao = (v) => {
    setFormData({
      id: v.id,
      destino: v.destino,
      dataInicio: formatarDataExibicao(v.dataInicio),
      dataFim: formatarDataExibicao(v.dataFim),
      responsavelId: v.usuarioResponsavelId,
      responsavelNome: v.usuarioResponsavel || "",
      participantes: (v.participantesIds || []).map((nome) => {
        const u = usuarios.find((u) => u.nome === nome);
        return u ? { id: u.id, nome: u.nome } : { id: null, nome };
      }),
      informacoes: v.politicasViagem || "",
      status: v.status || "PLANEJADA",
    });
    setIsModalOpen(true);
  };

  const confirmarExclusao = async () => {
    try {
      await api(`/api/viagens/${idParaExcluir}`, { method: "DELETE" });
      setViagens((prev) => prev.filter((v) => v.id !== idParaExcluir));
    } catch (err) {
      console.error("Erro ao excluir viagem:", err);
      alert("Erro ao excluir viagem.");
    }
    setIdParaExcluir(null);
  };

  const renderBotoesAcao = (linha) => {
    const viagemOriginal = viagens.find((v) => v.id === linha.id);
    return (
      <>
        <button
          className="btn-acao view"
          title="Visualizar Viagem"
          onClick={() => {
            setViagemSelecionada(viagemOriginal);
            setPanelAberto(true);
          }}
        >
          <span className="material-symbols-outlined">visibility</span>
        </button>
        {hasPrivileges && (
          <>
            <button
              className="btn-acao edit"
              title="Editar Viagem"
              onClick={() => handleAbrirEdicao(viagemOriginal)}
            >
              <span className="material-symbols-outlined">edit</span>
            </button>
            <button
              className="btn-acao delete"
              title="Excluir Viagem"
              onClick={() => setIdParaExcluir(viagemOriginal.id)}
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          </>
        )}
      </>
    );
  };

  const viagensFormatadasParaTabela = viagens.map((v) => ({
    ...v,
    dataInicio: formatarDataExibicao(v.dataInicio),
    dataFim: formatarDataExibicao(v.dataFim),
    status: <Badge status={v.status} />,
  }));

  const colaboradores = usuarios.filter(
    (u) => u.role === "COLABORADOR",
  );

  if (loading) {
    return (
      <div className="page-container">
        <p style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
          Carregando viagens...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Minhas Viagens</h1>
        {hasPrivileges && (
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              limparFormulario();
              setIsModalOpen(true);
            }}
          >
            + Nova Viagem
          </Button>
        )}
      </header>

      <Tabela
        colunas={colunasViagens}
        dados={viagensFormatadasParaTabela}
        renderAcoes={renderBotoesAcao}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          limparFormulario();
        }}
        title={formData.id ? "Editar Viagem" : "Nova Viagem"}
      >
        <form className="modal-form" onSubmit={(e) => e.preventDefault()}>
          <Input
            label="Destino*"
            placeholder="Ex: São Paulo, SP"
            value={formData.destino}
            onChange={(e) =>
              setFormData({ ...formData, destino: e.target.value })
            }
          />

          <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
            <Input
              label="Data Início*"
              placeholder="00/00/0000"
              value={formData.dataInicio}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dataInicio: mascaraData(e.target.value),
                })
              }
              style={{ marginBottom: 0 }}
            />
            <Input
              label="Data Fim*"
              placeholder="00/00/0000"
              value={formData.dataFim}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  dataFim: mascaraData(e.target.value),
                })
              }
              style={{ marginBottom: 0 }}
            />
          </div>

          {userRole === "admin" && (
            <Select
              label="Responsável (Gestor)*"
              value={formData.responsavelId || ""}
              onChange={(e) => {
                const u = usuarios.find(
                  (u) => String(u.id) === e.target.value,
                );
                setFormData({
                  ...formData,
                  responsavelId: u ? u.id : null,
                  responsavelNome: u ? u.nome : "",
                });
              }}
            >
              <option value="">Selecione...</option>
              {usuarios
                .filter((u) => u.role === "GESTOR" || u.role === "ADMIN")
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome}
                  </option>
                ))}
            </Select>
          )}

          <Select
            label="Status da Viagem"
            value={formData.status}
            onChange={(e) =>
              setFormData({ ...formData, status: e.target.value })
            }
          >
            <option value="PLANEJADA">Planejada</option>
            <option value="EM_ANDAMENTO">Em andamento</option>
            <option value="CONCLUIDA">Concluída</option>
            <option value="CANCELADA">Cancelada</option>
            <option value="ADIADA">Adiada</option>
          </Select>

          <div className="textarea-container">
            <label>Informações Adicionais (Regras, Acomodação)</label>
            <textarea
              className="textarea-padrao"
              placeholder="Insira as regras de despesas, nome do hotel, etc..."
              value={formData.informacoes}
              onChange={(e) =>
                setFormData({ ...formData, informacoes: e.target.value })
              }
            />
          </div>

          <div
            className="vinculo-participantes"
            style={{ marginBottom: "20px" }}
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <Select
                label="Vincular Colaborador"
                value={participanteSelecionado}
                onChange={(e) => setParticipanteSelecionado(e.target.value)}
                style={{ marginBottom: 0, flexGrow: 1 }}
              >
                <option value="">Selecione...</option>
                {colaboradores.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.nome}
                  </option>
                ))}
              </Select>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <label
                  style={{
                    visibility: "hidden",
                    marginBottom: "8px",
                    fontSize: "14px",
                  }}
                >
                  Alinhamento
                </label>
                <Button
                  variant="outline"
                  onClick={handleAddParticipante}
                  type="button"
                >
                  Adicionar
                </Button>
              </div>
            </div>

            {formData.participantes.length > 0 && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "12px",
                  backgroundColor: "var(--color-background-light)",
                  borderRadius: "8px",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    color: "var(--color-secondary-dark)",
                    marginBottom: "8px",
                    fontWeight: "bold",
                  }}
                >
                  Participantes Vinculados:
                </p>
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  {formData.participantes.map((p) => (
                    <li
                      key={p.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        backgroundColor: "white",
                        padding: "4px 8px",
                        borderRadius: "12px",
                        border: "1px solid var(--color-border-input)",
                        fontSize: "12px",
                      }}
                    >
                      {p.nome}
                      <span
                        className="material-symbols-outlined"
                        style={{
                          fontSize: "14px",
                          cursor: "pointer",
                          color: "#ef4444",
                        }}
                        onClick={() => handleRemoverParticipante(p.id)}
                      >
                        close
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="modal-actions-center">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSalvarViagem}>
              {formData.id ? "Salvar Alterações" : "Criar Viagem"}
            </Button>
          </div>
        </form>
      </Modal>

      {panelAberto && viagemSelecionada && (
        <div
          className="side-panel-overlay"
          onClick={() => setPanelAberto(false)}
        >
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <button
              className="btn-fechar-panel"
              onClick={() => setPanelAberto(false)}
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="panel-header-info">
              <h2>
                #{viagemSelecionada.id} &nbsp;&nbsp; {viagemSelecionada.destino}
              </h2>
              <p className="panel-datas">
                {formatarDataExibicao(viagemSelecionada.dataInicio)} -{" "}
                {formatarDataExibicao(viagemSelecionada.dataFim)}
              </p>
              <p className="panel-resp">{viagemSelecionada.usuarioResponsavel}</p>
            </div>

            <hr className="dashed-divider" />

            <div className="panel-section">
              <h3>Informações</h3>
              <p
                style={{
                  whiteSpace: "pre-wrap",
                  color: "var(--color-secondary-dark)",
                  fontSize: "14px",
                  lineHeight: "1.5",
                }}
              >
                {viagemSelecionada.politicasViagem ||
                  "Nenhuma informação adicional cadastrada para esta viagem."}
              </p>
            </div>

            <hr className="dashed-divider" />

            <div className="panel-section">
              <h3>Participantes</h3>
              <ul className="participantes-list">
                {viagemSelecionada.usuarioResponsavel && (
                  <li>
                    <span className="emoji-dot">🤝🏼</span>{" "}
                    {viagemSelecionada.usuarioResponsavel} (Responsável)
                  </li>
                )}
                {(viagemSelecionada.participantesIds || []).map((nome, index) => (
                  <li key={index}>
                    <span
                      className="color-dot"
                      style={{
                        backgroundColor: index % 2 === 0 ? "#F59E0B" : "#3B82F6",
                      }}
                    ></span>{" "}
                    {nome}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={!!idParaExcluir}
        onClose={() => setIdParaExcluir(null)}
        title="Tem certeza que deseja excluir esta viagem?"
      >
        <div className="modal-actions-center" style={{ marginTop: "32px" }}>
          <Button variant="outline" onClick={() => setIdParaExcluir(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarExclusao}>
            Excluir Viagem
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Viagens;
