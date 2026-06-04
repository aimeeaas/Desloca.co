import React, { useState, useRef, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import Tabela from "../../components/Tabela/Tabela";
import "./Despesas.css";
import Button from "../../components/UI/Button";
import Input from "../../components/UI/Input";
import Select from "../../components/UI/Select";
import Modal from "../../components/UI/Modal";
import Badge from "../../components/UI/Badge";
import { api, getUserId } from "../../services/api";

const Despesas = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [despesas, setDespesas] = useState([]);
  const [viagens, setViagens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [despesasComTipo, setDespesasComTipo] = useState([]); // Armazena dados originais com tipoArquivo

  useEffect(() => {
    const carregarDespesas = async () => {
      try {
        const userId = getUserId();
        const data = await api(`/api/despesas/me/${userId}`);
        // Armazena dados originais com tipoArquivo
        setDespesasComTipo(data);
        // Mapeia DespesaResponseDTO pro formato que a tabela já espera
        const mapeadas = data.map((d) => ({
          id: String(d.id),
          idViagem: String(d.viagemId),
          data: new Date(d.dataDespesa).toLocaleDateString("pt-BR"),
          categoria: d.categoria,
          descricao: d.descricao,
          valor: `${d.moeda === "USD" ? "US$" : d.moeda === "EUR" ? "€" : "R$"} ${Number(d.valor).toFixed(2).replace(".", ",")}`,
          status: d.statusReembolso,
          comprovanteId: d.id, // guarda o id pra buscar o comprovante depois
          tipoArquivo: d.tipoArquivo,
        }));
        setDespesas(mapeadas);
      } catch (err) {
        console.error("Erro ao carregar despesas:", err);
      } finally {
        setLoading(false);
      }
    };

    const carregarViagens = async () => {
      try {
        const userId = getUserId();
        const data = await api(`/api/viagens/usuario/${userId}`);
        setViagens(data || []);
      } catch (err) {
        console.error("Erro ao carregar viagens:", err);
      }
    };

    carregarDespesas();
    carregarViagens();
  }, []);

  const [novaDescricao, setNovaDescricao] = useState("");
  const [novoValor, setNovoValor] = useState("");
  const [novaMoeda, setNovaMoeda] = useState("BRL");
  const [novaData, setNovaData] = useState("");
  const [novaCategoria, setNovaCategoria] = useState("");
  const [novaViagem, setNovaViagem] = useState("");
  const [idEditando, setIdEditando] = useState(null);
  const [arquivoAnexado, setArquivoAnexado] = useState(null);
  const fileInputRef = useRef(null);

  const [idParaExcluir, setIdParaExcluir] = useState(null);
  const [modalPreviewAberto, setModalPreviewAberto] = useState(false);
  const [despesaSelecionada, setDespesaSelecionada] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const colunasDespesas = [
    { key: "id", label: "ID" },
    { key: "idViagem", label: "ID Viagem" },
    { key: "data", label: "Data" },
    { key: "categoria", label: "Categoria" },
    { key: "descricao", label: "Descrição" },
    { key: "valor", label: "Valor" },
    { key: "status", label: "Status" },
  ];

  const mascaraData = (valor) => {
    let v = valor.replace(/\D/g, "");
    if (v.length > 8) v = v.slice(0, 8);
    if (v.length >= 5) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
      return `${v.slice(0, 2)}/${v.slice(2)}`;
    }
    return v;
  };

  const limparFormulario = () => {
    setNovaDescricao("");
    setNovoValor("");
    setNovaMoeda("BRL");
    setNovaData("");
    setNovaCategoria("");
    setNovaViagem("");
    setArquivoAnexado(null);
    setIdEditando(null);
    setIsModalOpen(false);
  };

  const abrirModalExclusao = (id) => {
    setIdParaExcluir(id);
  };

  const confirmarExclusao = async () => {
    try {
      await api(`/api/despesas/${idParaExcluir}`, { method: "DELETE" });
      setDespesas((prev) => prev.filter((d) => d.id !== String(idParaExcluir)));
      setIdParaExcluir(null);
    } catch (err) {
      console.error("Erro ao excluir:", err);
    }
  };

  const handleVisualizar = async (linha) => {
    setDespesaSelecionada(linha);
    setModalPreviewAberto(true);
    try {
      const response = await fetch(
        `http://localhost:8080/api/despesas/${linha.comprovanteId}/comprovante`,
      );
      if (response.ok) {
        const blob = await response.blob();
        setPreviewUrl(URL.createObjectURL(blob));
      } else {
        setPreviewUrl(null);
      }
    } catch {
      setPreviewUrl(null);
    }
  };

  const fecharModalPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setModalPreviewAberto(false);
    setDespesaSelecionada(null);
    setPreviewUrl(null);
  };

  const handleAbrirEdicao = (linha) => {
    setIdEditando(linha.id);
    setNovaDescricao(linha.descricao !== "-" ? linha.descricao : "");
    const [simbolo, valorNum] = linha.valor.split(" ");
    setNovaMoeda(simbolo === "US$" ? "USD" : simbolo === "€" ? "EUR" : "BRL");
    setNovoValor(valorNum || "");
    setNovaData(linha.data !== "-" ? linha.data : "");
    setNovaCategoria(linha.categoria !== "-" ? linha.categoria : "");
    setNovaViagem(linha.idViagem !== "-" ? linha.idViagem : "");
    setIsModalOpen(true);
  };

  // --- MAPPERS PARA A API JAVA ---
  const formatarValorParaAPI = (valorString) => {
    if (!valorString) return 0.0;
    // Converte "150,00" em 150.50 (BigDecimal exigido pela Ana)
    const valorLimpo = valorString.replace(/[^\d,]/g, "").replace(",", ".");
    return parseFloat(valorLimpo);
  };

  const formatarDataParaAPI = (dataBr) => {
    if (!dataBr) return null;
    const [dia, mes, ano] = dataBr.split("/");
    // O backend da Ana espera LocalDateTime: "2026-05-20T00:00:00"
    return `${ano}-${mes}-${dia}T00:00:00`;
  };

  const mapearDespesas = (data) =>
    data.map((d) => ({
      id: String(d.id),
      idViagem: String(d.viagemId),
      data: new Date(d.dataDespesa).toLocaleDateString("pt-BR"),
      categoria: d.categoria,
      descricao: d.descricao,
      valor: `${d.moeda === "USD" ? "US$" : d.moeda === "EUR" ? "€" : "R$"} ${Number(d.valor).toFixed(2).replace(".", ",")}`,
      status: d.statusReembolso,
      comprovanteId: d.id,
      tipoArquivo: d.tipoArquivo,
    }));

  const handleSalvarDespesa = async () => {
    if (!novaViagem) {
      alert("Selecione uma viagem.");
      return;
    }
    if (!novaCategoria) {
      alert("Selecione uma categoria.");
      return;
    }

    try {
      const userId = getUserId();
      const despesaDTO = {
        descricao: novaDescricao,
        categoria: novaCategoria,
        dataDespesa: formatarDataParaAPI(novaData),
        valor: formatarValorParaAPI(novoValor),
        moeda: novaMoeda,
        viagemId: Number(novaViagem),
      };

      console.log("[Despesas] Salvando:", despesaDTO, "arquivo:", arquivoAnexado?.name ?? "nenhum");

      if (idEditando) {
        // Edição: PUT aceita JSON simples
        await api(`/api/despesas/${idEditando}`, {
          method: "PUT",
          body: JSON.stringify(despesaDTO),
        });
        console.log("[Despesas] PUT ok");
      } else {
        // Nova despesa: sempre multipart (backend só aceita multipart no POST)
        const formData = new FormData();
        formData.append(
          "despesa",
          new Blob([JSON.stringify(despesaDTO)], { type: "application/json" }),
        );
        if (arquivoAnexado) {
          formData.append("comprovante", arquivoAnexado);
        }

        const response = await fetch("http://localhost:8080/api/despesas", {
          method: "POST",
          headers: { usuarioId: userId },
          body: formData,
        });
        console.log("[Despesas] POST response status:", response.status);
        if (!response.ok) {
          const text = await response.text();
          console.error("[Despesas] POST erro body:", text);
          throw new Error(`Erro ${response.status}: ${text}`);
        }
      }

      // Recarrega a lista do back
      const data = await api(`/api/despesas/me/${userId}`);
      setDespesas(mapearDespesas(data));
      limparFormulario();
    } catch (err) {
      console.error("Erro ao salvar despesa:", err);
      alert("Erro ao salvar despesa. Verifique o console.");
    }
  };

  const handleRemoverArquivo = (e) => {
    e.stopPropagation();
    setArquivoAnexado(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const renderBotoesAcao = (linha) => {
    // Busca a linha original para a Badge não atrapalhar o Modal de Exclusão
    const despesaOriginal = despesas.find((d) => d.id === linha.id);

    return (
      <>
        <button
          className="btn-acao view"
          title="Visualizar"
          onClick={() => handleVisualizar(despesaOriginal)}
        >
          <span className="material-symbols-outlined">visibility</span>
        </button>
        <button
          className="btn-acao edit"
          title="Editar"
          onClick={() => handleAbrirEdicao(despesaOriginal)}
        >
          <span className="material-symbols-outlined">edit</span>
        </button>
        <button
          className="btn-acao delete"
          title="Excluir"
          onClick={() => abrirModalExclusao(despesaOriginal.id)}
        >
          <span className="material-symbols-outlined">delete</span>
        </button>
      </>
    );
  };

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) setArquivoAnexado(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png"],
      "application/pdf": [".pdf"],
    },
  });

  // Mapeia as despesas para injetar a Badge visual na Tabela
  const despesasComBadges = despesas.map((d) => ({
    ...d,
    status: <Badge status={d.status} />,
  }));

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Minhas Despesas</h1>
        <Button
          variant="primary"
          type="button"
          onClick={() => {
            limparFormulario();
            setIsModalOpen(true);
          }}
        >
          + Nova Despesa
        </Button>
      </header>

      <Tabela
        colunas={colunasDespesas}
        dados={despesasComBadges}
        renderAcoes={renderBotoesAcao}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={limparFormulario}
        title={idEditando ? "Editar Despesa" : "Nova Despesa"}
      >
        <div
          {...getRootProps()}
          className={`upload-area-modal ${isDragActive ? "active" : ""}`}
        >
          <input {...getInputProps()} />
          {arquivoAnexado ? (
            <div className="arquivo-selecionado">
              <span className="material-symbols-outlined arquivo-icon">
                description
              </span>
              <span className="nome-arquivo">{arquivoAnexado.name}</span>
              <button
                type="button"
                className="btn-remover-arquivo"
                onClick={handleRemoverArquivo}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
          ) : (
            <>
              <span className="material-symbols-outlined upload-icon">
                description
              </span>
              <p>
                {isDragActive
                  ? "Solte o comprovante aqui..."
                  : "Arraste o comprovante ou clique para buscar"}
              </p>
            </>
          )}
        </div>

        <form className="modal-form" onSubmit={(e) => e.preventDefault()}>
          <Input
            label="Descrição*"
            type="text"
            placeholder="Ex: Almoço com o cliente"
            value={novaDescricao}
            onChange={(e) => setNovaDescricao(e.target.value)}
          />

          <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
            <Input
              label="Valor*"
              type="text"
              placeholder="00,00"
              value={novoValor}
              onChange={(e) => setNovoValor(e.target.value)}
              style={{ marginBottom: 0 }}
            />
            <Select
              label="Moeda"
              value={novaMoeda}
              onChange={(e) => setNovaMoeda(e.target.value)}
              style={{ marginBottom: 0, width: "100px" }}
            >
              <option value="BRL">BRL</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </Select>
          </div>

          <Input
            label="Data*"
            type="text"
            placeholder="00/00/0000"
            value={novaData}
            onChange={(e) => setNovaData(mascaraData(e.target.value))}
          />

          <Select
            label="Categoria*"
            value={novaCategoria}
            onChange={(e) => setNovaCategoria(e.target.value)}
          >
            <option value="">Selecione...</option>
            <option value="TRANSPORTE">Transporte</option>
            <option value="HOSPEDAGEM">Hospedagem</option>
            <option value="ALIMENTACAO">Alimentação</option>
            <option value="SAUDE">Saúde</option>
            <option value="PASSAGEM">Passagem</option>
            <option value="ESTACIONAMENTO">Estacionamento</option>
            <option value="PEDAGIO">Pedágio</option>
            <option value="INTERNET">Internet</option>
            <option value="TAXAS_SERVICOS">Taxas e Serviços</option>
            <option value="OUTRO">Outro</option>
          </Select>

          <Select
            label="Viagem*"
            value={novaViagem}
            onChange={(e) => setNovaViagem(e.target.value)}
          >
            <option value="">Selecione...</option>
            {viagens.map((v) => (
              <option key={v.id} value={String(v.id)}>
                #{v.id} — {v.destino}
              </option>
            ))}
          </Select>

          <div className="modal-actions-center">
            <Button variant="outline" type="button" onClick={limparFormulario}>
              Cancelar
            </Button>
            <Button variant="primary" type="button" onClick={handleSalvarDespesa}>
              Salvar Despesa
            </Button>
          </div>
        </form>
      </Modal>

      {despesaSelecionada && (
        <Modal
          isOpen={modalPreviewAberto}
          onClose={fecharModalPreview}
          title="Detalhes da Despesa"
        >
          <div className="preview-despesa-vertical">
            <div className="preview-despesa-header">
              <div className="info-group">
                <label>Descrição</label>
                <p>{despesaSelecionada.descricao}</p>
              </div>

              <div className="info-row-top">
                <div className="info-group">
                  <label>Valor</label>
                  <p className="info-valor">{despesaSelecionada.valor}</p>
                </div>
                <div className="info-group">
                  <label>Data</label>
                  <p>{despesaSelecionada.data}</p>
                </div>
                <div className="info-group">
                  <label>Categoria</label>
                  <p>{despesaSelecionada.categoria}</p>
                </div>
              </div>
            </div>

            <div className="preview-despesa-comprovante-center">
              {previewUrl ? (
                despesaSelecionada.tipoArquivo?.startsWith("image/") ? (
                  <img src={previewUrl} alt="Comprovante" />
                ) : (
                  <iframe
                    src={previewUrl}
                    title="Comprovante"
                    className="iframe-preview"
                  />
                )
              ) : (
                <div className="mock-preview-box">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "48px", color: "#c2c9d1" }}
                  >
                    receipt_long
                  </span>
                  <p>Sem comprovante anexado</p>
                </div>
              )}
            </div>
          </div>

          <div className="modal-actions-center">
            <Button variant="outline" onClick={fecharModalPreview}>
              Fechar
            </Button>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={!!idParaExcluir}
        onClose={() => setIdParaExcluir(null)}
        title="Tem certeza que deseja excluir essa despesa?"
      >
        <div className="modal-actions-center" style={{ marginTop: "32px" }}>
          <Button variant="outline" onClick={() => setIdParaExcluir(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarExclusao}>
            Excluir Despesa
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Despesas;
