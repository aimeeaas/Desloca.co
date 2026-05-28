import React, { useState, useEffect } from "react";
import Tabela from "../../components/Tabela/Tabela";
import Modal from "../../components/UI/Modal";
import Button from "../../components/UI/Button";
import Select from "../../components/UI/Select";
import Input from "../../components/UI/Input";
import Badge from "../../components/UI/Badge";
import "./Reembolso.css";
import { api, getUserId } from "../../services/api";

const formatarData = (isoStr) => {
  if (!isoStr) return "-";
  const [datePart] = isoStr.split("T");
  const [ano, mes, dia] = datePart.split("-");
  return `${dia}/${mes}/${ano}`;
};

const formatarMoeda = (valor) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor || 0);

const Reembolso = () => {
  const userRole = localStorage.getItem("userRole") || "colaborador";
  const userId = getUserId();
  const hasPrivileges = userRole === "gestor" || userRole === "admin";

  const [reembolsos, setReembolsos] = useState([]);
  const [loading, setLoading] = useState(true);

  const [idParaExcluir, setIdParaExcluir] = useState(null);
  const [idParaAprovar, setIdParaAprovar] = useState(null);
  const [idParaRejeitar, setIdParaRejeitar] = useState(null);

  const [modalPreviewAberto, setModalPreviewAberto] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState(null);

  const [buscaTexto, setBuscaTexto] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [filtroData, setFiltroData] = useState("");
  const [filtroValor, setFiltroValor] = useState("TODOS");

  const colunasReembolsos = [
    { key: "id", label: "ID" },
    { key: "colaborador", label: "Colaborador" },
    { key: "viagemId", label: "Viagem ID" },
    { key: "data", label: "Data" },
    { key: "categoria", label: "Categoria" },
    { key: "valor", label: "Valor" },
    { key: "status", label: "Status" },
  ];

  const carregarReembolsos = async () => {
    try {
      let endpoint;
      if (hasPrivileges) endpoint = `/api/despesas/equipe/${userId}`;
      else endpoint = `/api/despesas/me/${userId}`;
      const data = await api(endpoint);
      const mapeado = (data || []).map((d) => ({
        id: d.id,
        colaborador: d.usuario || "-",
        viagemId: d.viagemId,
        data: formatarData(d.dataDespesa),
        dataISO: d.dataDespesa,
        categoria: d.categoria,
        valor: formatarMoeda(d.valor),
        valorNumerico: Number(d.valor),
        status: d.statusReembolso,
      }));
      setReembolsos(mapeado);
    } catch (err) {
      console.error("Erro ao carregar reembolsos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarReembolsos();
  }, []);

  const confirmarAprovacao = async () => {
    try {
      await api(`/api/despesas/${idParaAprovar}/status?novoStatus=APROVADO`, {
        method: "PATCH",
      });
      setReembolsos((prev) =>
        prev.map((r) =>
          r.id === idParaAprovar ? { ...r, status: "APROVADO" } : r,
        ),
      );
    } catch (err) {
      console.error("Erro ao aprovar:", err);
    }
    setIdParaAprovar(null);
  };

  const confirmarRejeicao = async () => {
    try {
      await api(`/api/despesas/${idParaRejeitar}/status?novoStatus=REJEITADO`, {
        method: "PATCH",
      });
      setReembolsos((prev) =>
        prev.map((r) =>
          r.id === idParaRejeitar ? { ...r, status: "REJEITADO" } : r,
        ),
      );
    } catch (err) {
      console.error("Erro ao rejeitar:", err);
    }
    setIdParaRejeitar(null);
  };

  const confirmarExclusao = async () => {
    try {
      await api(`/api/despesas/${idParaExcluir}`, { method: "DELETE" });
      setReembolsos((prev) => prev.filter((r) => r.id !== idParaExcluir));
    } catch (err) {
      console.error("Erro ao excluir:", err);
    }
    setIdParaExcluir(null);
  };

  const renderAcoes = (linha) => {
    const isPendente = linha.status === "PENDENTE";
    return (
      <div className="acoes-reembolso">
        <button
          className="btn-acao view"
          title="Ver Detalhes"
          onClick={() => {
            setItemSelecionado(linha);
            setModalPreviewAberto(true);
          }}
        >
          <span className="material-symbols-outlined">visibility</span>
        </button>

        {hasPrivileges && (
          <>
            <button
              className="btn-acao"
              title="Aprovar"
              disabled={!isPendente}
              style={{
                color: isPendente ? "#10b981" : "#cbd5e1",
                opacity: isPendente ? 1 : 0.3,
              }}
              onClick={() => isPendente && setIdParaAprovar(linha.id)}
            >
              <span className="material-symbols-outlined">check_circle</span>
            </button>

            <button
              className="btn-acao"
              title="Rejeitar"
              disabled={!isPendente}
              style={{
                color: isPendente ? "#ef4444" : "#cbd5e1",
                opacity: isPendente ? 1 : 0.3,
              }}
              onClick={() => isPendente && setIdParaRejeitar(linha.id)}
            >
              <span className="material-symbols-outlined">cancel</span>
            </button>
          </>
        )}

        <button
          className="btn-acao delete"
          title="Excluir"
          onClick={() => setIdParaExcluir(linha.id)}
        >
          <span className="material-symbols-outlined">delete</span>
        </button>
      </div>
    );
  };

  const reembolsosFiltrados = reembolsos
    .filter((r) => {
      const termoBusca = buscaTexto.toLowerCase();
      const matchBusca =
        r.colaborador.toLowerCase().includes(termoBusca) ||
        String(r.viagemId).toLowerCase().includes(termoBusca) ||
        r.categoria.toLowerCase().includes(termoBusca);

      const matchStatus = filtroStatus === "TODOS" || r.status === filtroStatus;

      let matchData = true;
      if (filtroData) {
        const [ano, mes, dia] = filtroData.split("-");
        const dataFormatada = `${dia}/${mes}/${ano}`;
        matchData = r.data === dataFormatada;
      }

      let matchValor = true;
      if (filtroValor !== "TODOS") {
        const v = r.valorNumerico;
        if (filtroValor === "Ate200") matchValor = v <= 200;
        if (filtroValor === "Ate500") matchValor = v > 200 && v <= 500;
        if (filtroValor === "Acima500") matchValor = v > 500;
      }

      return matchBusca && matchStatus && matchData && matchValor;
    })
    .map((r) => ({ ...r, status: <Badge status={r.status} /> }));

  if (loading) {
    return (
      <div className="page-container">
        <p style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
          Carregando reembolsos...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header" style={{ marginBottom: "20px" }}>
        <h1>Gestão de Reembolsos</h1>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px",
          marginBottom: "20px",
          alignItems: "end",
          padding: "0 4px",
        }}
      >
        <Input
          label="Buscar despesa"
          placeholder="Nome, ID..."
          value={buscaTexto}
          onChange={(e) => setBuscaTexto(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <Input
          label="Filtrar por data"
          type="date"
          value={filtroData}
          onChange={(e) => setFiltroData(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <Select
          label="Faixa de preço"
          value={filtroValor}
          onChange={(e) => setFiltroValor(e.target.value)}
          style={{ marginBottom: 0 }}
        >
          <option value="TODOS">Todos os valores</option>
          <option value="Ate200">Até R$ 200,00</option>
          <option value="Ate500">De R$ 201 a R$ 500</option>
          <option value="Acima500">Acima de R$ 500,00</option>
        </Select>
        <Select
          label="Status"
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          style={{ marginBottom: 0 }}
        >
          <option value="TODOS">Todos os status</option>
          <option value="PENDENTE">Pendentes</option>
          <option value="APROVADO">Aprovados</option>
          <option value="REJEITADO">Rejeitados</option>
        </Select>
      </div>

      <Tabela
        colunas={colunasReembolsos}
        dados={reembolsosFiltrados}
        renderAcoes={renderAcoes}
      />

      <Modal
        isOpen={!!idParaExcluir}
        onClose={() => setIdParaExcluir(null)}
        title="Tem certeza que deseja excluir este registro de reembolso?"
      >
        <div className="modal-actions-center">
          <Button variant="outline" onClick={() => setIdParaExcluir(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarExclusao}>
            Excluir Registro
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={!!idParaAprovar}
        onClose={() => setIdParaAprovar(null)}
        title="Confirma a aprovação deste reembolso?"
      >
        <div className="modal-actions-center">
          <Button variant="outline" onClick={() => setIdParaAprovar(null)}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={confirmarAprovacao}>
            Confirmar Aprovação
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={!!idParaRejeitar}
        onClose={() => setIdParaRejeitar(null)}
        title="Tem certeza de que deseja rejeitar este pedido de reembolso?"
      >
        <div className="modal-actions-center">
          <Button variant="outline" onClick={() => setIdParaRejeitar(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarRejeicao}>
            Confirmar Rejeição
          </Button>
        </div>
      </Modal>

      {itemSelecionado && (
        <Modal
          isOpen={modalPreviewAberto}
          onClose={() => {
            setModalPreviewAberto(false);
            setItemSelecionado(null);
          }}
          title={`Despesa — ID ${itemSelecionado.id}`}
        >
          <div className="preview-reembolso-mock">
            <div className="mock-file-view">
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: "64px",
                  color: "var(--color-secondary-dark)",
                  marginBottom: "16px",
                }}
              >
                receipt_long
              </span>
              <div style={{ color: "#666", lineHeight: "1.6" }}>
                <p>
                  Colaborador: <strong>{itemSelecionado.colaborador}</strong>
                </p>
                <p>
                  Data: <strong>{itemSelecionado.data}</strong>
                </p>
                <p>
                  Categoria: <strong>{itemSelecionado.categoria}</strong>
                </p>
                <p>
                  Valor:{" "}
                  <strong style={{ color: "#16a34a" }}>
                    {itemSelecionado.valor}
                  </strong>
                </p>
              </div>
            </div>
            <div className="modal-actions-center" style={{ marginTop: "24px" }}>
              <Button
                variant="outline"
                onClick={() => {
                  setModalPreviewAberto(false);
                  setItemSelecionado(null);
                }}
              >
                Fechar
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Reembolso;
