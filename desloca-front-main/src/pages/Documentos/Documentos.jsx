import React, { useState, useRef, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import Tabela from "../../components/Tabela/Tabela";
import "./Documentos.css";
import Button from "../../components/UI/Button";
import Input from "../../components/UI/Input";
import Select from "../../components/UI/Select";
import Modal from "../../components/UI/Modal";
import { api, getUserId } from "../../services/api";

const formatarDataBr = (isoDate) => {
  if (!isoDate) return "-";
  const [ano, mes, dia] = isoDate.split("-");
  return `${dia}/${mes}/${ano}`;
};

const Documentos = () => {
  // Lista inicial atualizada com os nomes oficiais da Aimee
  const [documentos, setDocumentos] = useState([
    {
      id: "001",
      documento: "Documento de Identificação (RG, CIN, CNH, RNE/RNM)",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
    {
      id: "002",
      documento: "Passaporte",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
    {
      id: "003",
      documento: "Visto",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
    {
      id: "004",
      documento: "Comprovante de Vacinação",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
    {
      id: "005",
      documento: "Passagem (bilhete aéreo ou rodoviário)",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
    {
      id: "006",
      documento: "Seguro Viagem (se fornecido pela empresa)",
      vencimento: "-",
      status: "PENDENTE",
      arquivoFisico: null,
    },
  ]);
  const [documentosBack, setDocumentosBack] = useState([]);

  useEffect(() => {
    const carregar = async () => {
      try {
        const userId = getUserId();
        const data = (await api(`/api/documentos/meus/${userId}`)) || [];
        setDocumentosBack(data); // DocumentoResponseDTO[]
        setDocumentos((prev) =>
          prev.map((doc) => {
            const docBack = data.find((d) => d.tipoDocumento === doc.documento);
            return docBack
              ? {
                  ...doc,
                  vencimento: formatarDataBr(docBack.vencimento),
                  status: "CONCLUIDO",
                }
              : doc;
          }),
        );
      } catch (err) {
        console.error("Erro ao carregar documentos:", err);
      }
    };
    carregar();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [arquivoPendente, setArquivoPendente] = useState(null);
  const [novoDocumentoNome, setNovoDocumentoNome] = useState("");
  const [novoVencimento, setNovoVencimento] = useState("");
  const [idParaExcluir, setIdParaExcluir] = useState(null);

  const [modalPreviewAberto, setModalPreviewAberto] = useState(false);
  const [docSelecionado, setDocSelecionado] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const fileInputRef = useRef(null);

  const colunasDocumentos = [
    { key: "id", label: "ID" },
    { key: "documento", label: "Documento" },
    { key: "vencimento", label: "Vencimento" },
    { key: "status", label: "Status" },
    { key: "exigencia", label: "Exigência" },
  ];

  const renderBadgeExigencia = (nomeDocumento) => {
    // Atualizado com os nomes exatos para o match funcionar
    const obrigatorios = [
      "Documento de Identificação (RG, CIN, CNH, RNE/RNM)",
      "Passaporte",
      "Comprovante de Vacinação",
      "Passagem (bilhete aéreo ou rodoviário)",
    ];
    const isObrigatorio = obrigatorios.includes(nomeDocumento);
    return (
      <span
        className={`badge-exigencia ${isObrigatorio ? "obrigatorio" : "opcional"}`}
      >
        {isObrigatorio ? "OBRIGATÓRIO" : "OPCIONAL"}
      </span>
    );
  };

  const documentosComBadges = documentos.map((doc) => ({
    ...doc,
    exigencia: renderBadgeExigencia(doc.documento),
  }));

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

  const handleSalvarDocumento = async () => {
    if (!novoDocumentoNome) {
      alert("Selecione o tipo de documento.");
      return;
    }

    // Se está editando, não precisa de arquivo
    if (!idEditando && !arquivoPendente) {
      alert("Nenhum arquivo selecionado.");
      return;
    }

    try {
      const userId = getUserId();
      const obrigatorios = [
        "Documento de Identificação (RG, CIN, CNH, RNE/RNM)",
        "Passaporte",
        "Comprovante de Vacinação",
        "Passagem (bilhete aéreo ou rodoviário)",
      ];

      const docDTO = {
        tipoDocumento: novoDocumentoNome,
        vencimento: novoVencimento
          ? novoVencimento.split("/").reverse().join("-") // dd/mm/yyyy → yyyy-mm-dd
          : null,
        obrigatorio: obrigatorios.includes(novoDocumentoNome),
      };

      // Se está editando (idEditando preenchido)
      if (idEditando) {
        console.log("[Documentos] Atualizando documento id=" + idEditando, docDTO);
        
        const docBack = documentosBack.find(
          (d) => d.tipoDocumento === documentos.find((doc) => doc.id === idEditando)?.documento
        );

        if (docBack) {
          const response = await fetch(
            `http://localhost:8080/api/documentos/${docBack.id}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(docDTO),
            }
          );

          console.log("[Documentos] PUT response status:", response.status);
          if (!response.ok) {
            const text = await response.text();
            console.error("[Documentos] PUT erro body:", text);
            throw new Error(`Erro ${response.status}: ${text}`);
          }

          // Atualiza checklist local
          setDocumentos((prev) =>
            prev.map((doc) =>
              doc.id === idEditando
                ? {
                    ...doc,
                    vencimento: novoVencimento || "-",
                    status: "CONCLUIDO",
                  }
                : doc,
            ),
          );
        }
      } else {
        // Nova upload (POST)
        console.log("[Documentos] Enviando novo upload:", docDTO, "arquivo:", arquivoPendente.name);

        const formData = new FormData();
        formData.append("documento", arquivoPendente);
        formData.append(
          "docDados",
          new Blob([JSON.stringify(docDTO)], { type: "application/json" }),
        );

        const response = await fetch("http://localhost:8080/api/documentos/upload", {
          method: "POST",
          headers: { usuarioId: userId },
          body: formData,
        });

        console.log("[Documentos] POST response status:", response.status);
        if (!response.ok) {
          const text = await response.text();
          console.error("[Documentos] POST erro body:", text);
          throw new Error(`Erro ${response.status}: ${text}`);
        }

        // Atualiza checklist local
        setDocumentos((prev) =>
          prev.map((doc) =>
            doc.documento === novoDocumentoNome
              ? {
                  ...doc,
                  vencimento: novoVencimento || "-",
                  status: "CONCLUIDO",
                  arquivoFisico: arquivoPendente,
                }
              : doc,
          ),
        );
      }

      // Recarrega lista do back
      const data = await api(`/api/documentos/meus/${userId}`);
      setDocumentosBack(data);
      fecharModalEdicao();
    } catch (err) {
      console.error("Erro ao salvar documento:", err);
      alert("Erro ao enviar documento.");
    }
  };

  const handleAbrirEdicao = (linha) => {
    setIdEditando(linha.id);
    setNovoDocumentoNome(linha.documento);
    setNovoVencimento(linha.vencimento !== "-" ? linha.vencimento : "");
    setIsModalOpen(true);
  };

  const handleVisualizar = async (linha) => {
    if (!linha.arquivoFisico && documentosBack.length === 0) return;

    // Tenta achar o id real do back pelo tipoDocumento
    const docBack = documentosBack.find(
      (d) => d.tipoDocumento === linha.documento,
    );

    if (docBack) {
      setDocSelecionado(linha);
      setModalPreviewAberto(true);
      try {
        const response = await fetch(
          `http://localhost:8080/api/documentos/download/${docBack.id}`,
        );
        const blob = await response.blob();
        setPreviewUrl(URL.createObjectURL(blob));
      } catch {
        setPreviewUrl(null);
      }
    } else if (linha.arquivoFisico) {
      // fallback local
      setDocSelecionado(linha);
      setPreviewUrl(URL.createObjectURL(linha.arquivoFisico));
      setModalPreviewAberto(true);
    }
  };

  const confirmarExclusao = async () => {
    const docBack = documentosBack.find(
      (d) =>
        d.tipoDocumento ===
        documentos.find((doc) => doc.id === idParaExcluir)?.documento,
    );
    if (docBack) {
      try {
        await api(`/api/documentos/${docBack.id}`, { method: "DELETE" });
        const userId = getUserId();
        const data = await api(`/api/documentos/meus/${userId}`);
        setDocumentosBack(data);
      } catch (err) {
        console.error("Erro ao excluir documento:", err);
      }
    }
    setDocumentos((prev) =>
      prev.map((d) =>
        d.id === idParaExcluir
          ? { ...d, vencimento: "-", status: "PENDENTE", arquivoFisico: null }
          : d,
      ),
    );
    setIdParaExcluir(null);
  };

  const fecharModalEdicao = () => {
    setIsModalOpen(false);
    setArquivoPendente(null);
    setNovoDocumentoNome("");
    setNovoVencimento("");
    setIdEditando(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fecharModalPreview = () => {
    setModalPreviewAberto(false);
    setDocSelecionado(null);
    setPreviewUrl(null);
  };

  const renderBotoesAcao = (linha) => {
    const isConcluido = linha.status === "CONCLUIDO";

    return (
      <>
        <button
          className="btn-acao view"
          disabled={!isConcluido}
          onClick={() => isConcluido && handleVisualizar(linha)}
          style={{ opacity: isConcluido ? 1 : 0.3 }}
        >
          <span className="material-symbols-outlined">visibility</span>
        </button>
        <button
          className="btn-acao edit"
          disabled={!isConcluido}
          onClick={() => isConcluido && handleAbrirEdicao(linha)}
          style={{ opacity: isConcluido ? 1 : 0.3 }}
        >
          <span className="material-symbols-outlined">edit</span>
        </button>
        <button
          className="btn-acao delete"
          disabled={!isConcluido}
          onClick={() => isConcluido && setIdParaExcluir(linha.id)}
          style={{ opacity: isConcluido ? 1 : 0.3 }}
        >
          <span className="material-symbols-outlined">delete</span>
        </button>
      </>
    );
  };

  const onDropDoc = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setArquivoPendente(file);
      setIsModalOpen(true);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropDoc,
    multiple: false,
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Documentos</h1>
      </header>

      <div
        {...getRootProps()}
        className={`upload-area ${isDragActive ? "drag-active" : ""}`}
      >
        <input {...getInputProps()} />
        <span className="material-symbols-outlined upload-icon">
          description
        </span>
        <p>
          {isDragActive
            ? "Solte o documento para classificar..."
            : "Arraste seus documentos aqui ou clique para procurar"}
        </p>
      </div>

      <Tabela
        colunas={colunasDocumentos}
        dados={documentosComBadges}
        renderAcoes={renderBotoesAcao}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={fecharModalEdicao}
        title="Classificar Documento"
      >
        <div className="arquivo-selecionado-modal">
          <span className="material-symbols-outlined arquivo-icon">
            description
          </span>
          <span className="nome-arquivo">
            {arquivoPendente ? arquivoPendente.name : "Arquivo carregado"}
          </span>
        </div>
        <form className="modal-form" onSubmit={(e) => e.preventDefault()}>
          <Select
            label="Qual documento você está enviando?*"
            value={novoDocumentoNome}
            onChange={(e) => setNovoDocumentoNome(e.target.value)}
            disabled={!!idEditando}
          >
            <option value="">Selecione...</option>
            {documentos
              .filter((d) => d.status === "PENDENTE" || d.id === idEditando)
              .map((d) => (
                <option key={d.id} value={d.documento}>
                  {d.documento}
                </option>
              ))}
          </Select>

          <Input
            label="Data de Vencimento"
            placeholder="00/00/0000"
            value={novoVencimento}
            onChange={(e) => setNovoVencimento(mascaraData(e.target.value))}
          />

          <div className="modal-actions-center">
            <Button variant="outline" onClick={fecharModalEdicao}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSalvarDocumento}>
              Salvar no Checklist
            </Button>
          </div>
        </form>
      </Modal>

      {docSelecionado && (
        <Modal
          isOpen={modalPreviewAberto}
          onClose={fecharModalPreview}
          title={docSelecionado.documento}
          subtitle={`Vencimento: ${docSelecionado.vencimento}`}
          className="modal-preview-content"
        >
          <div className="preview-body" onClick={(e) => e.stopPropagation()}>
            {previewUrl ? (
              docSelecionado.arquivoFisico?.type.startsWith("image/") ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{ maxWidth: "100%", borderRadius: "8px" }}
                />
              ) : (
                <iframe
                  src={previewUrl}
                  title="Doc"
                  className="iframe-preview"
                />
              )
            ) : (
              <p>Erro ao carregar preview.</p>
            )}
          </div>
        </Modal>
      )}

      <Modal
        isOpen={!!idParaExcluir}
        onClose={() => setIdParaExcluir(null)}
        title="Remover anexo?"
      >
        <p style={{ marginBottom: "20px" }}>
          O documento voltará para o status PENDENTE.
        </p>
        <div className="modal-actions-center">
          <Button variant="outline" onClick={() => setIdParaExcluir(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmarExclusao}>
            Remover Arquivo
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Documentos;
