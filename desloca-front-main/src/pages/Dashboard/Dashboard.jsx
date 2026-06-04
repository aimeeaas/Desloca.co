import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import { api, getUserId } from "../../services/api";

const Dashboard = () => {
  const userRole = localStorage.getItem("userRole") || "gestor";
  const userName =
    JSON.parse(localStorage.getItem("user") || "{}")?.nome || "Usuário";
  const userId = getUserId();
  const isAdmin = userRole === "admin";

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await api(`/api/dashboard/${userId}`);
        setDashboardData(data);
        console.log(data);
      } catch (error) {
        console.error("Erro ao buscar dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [userId]);

  const formatarMoeda = (valor) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor || 0);

  const formatarData = (dataStr) => {
    if (!dataStr) return "-";
    const [datePart] = dataStr.split("T");
    const [ano, mes, dia] = datePart.split("-");
    return `${dia}/${mes}/${ano}`;
  };

  const topCategorias = dashboardData
    ? Object.entries(
        (isAdmin
          ? dashboardData.despesasPorCategoriaGlobal
          : dashboardData.despesasPorCategoriaEquipe) || {},
      )
        .map(([categoria, valor]) => ({ categoria, valor: Number(valor) }))
        .sort((a, b) => b.valor - a.valor)
        .slice(0, 5)
    : [];

  if (loading) {
    return (
      <div
        className="page-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <p style={{ color: "var(--color-primary)", fontWeight: "bold" }}>
          Carregando métricas...
        </p>
      </div>
    );
  }

  if (!dashboardData) return null;

  return (
    <div className="page-container">
      <header className="page-header" style={{ marginBottom: "24px" }}>
        <div>
          <h1>Visão Geral</h1>
          <p style={{ color: "var(--color-gray)", marginTop: "4px" }}>
            Bem-vindo(a) de volta, <strong>{userName}</strong>. Aqui está o
            resumo {isAdmin ? "da empresa" : "da sua equipe"}.
          </p>
        </div>
      </header>

      <div className="dashboard-grid-kpis">
        <div className="kpi-card highlight-card">
          <div className="kpi-icon">
            <span className="material-symbols-outlined">payments</span>
          </div>
          <div className="kpi-info">
            <p>Gastos {isAdmin ? "Globais (Empresa)" : "da Equipe"}</p>
            <h3>
              {formatarMoeda(
                isAdmin
                  ? dashboardData.gastoGlobalEmpresa
                  : dashboardData.totalGastoEquipe,
              )}
            </h3>
            <h4> (aprovados: 
              {formatarMoeda(
                isAdmin
                  ? dashboardData.gastoGlobalAprovado
                  : dashboardData.totalGastoEquipeAprovado,
              )})
            </h4>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon danger">
            <span className="material-symbols-outlined">receipt_long</span>
          </div>
          <div className="kpi-info">
            <p>Reembolsos Pendentes</p>
            <h3>
              {isAdmin
                ? dashboardData.reembolsosPendentesGlobais ?? 0
                : dashboardData.reembolsosPendentesEquipe ?? 0}
            </h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon warning">
            <span className="material-symbols-outlined">flight_takeoff</span>
          </div>
          <div className="kpi-info">
            <p>{isAdmin ? "Viagens Ativas" : "Próximas Viagens"}</p>
            <h3>
              {isAdmin
                ? dashboardData.totalViagensAtivasEmpresa ?? 0
                : (dashboardData.proximasViagensEquipe || []).length}
            </h3>
          </div>
        </div>

        {isAdmin && (
          <div className="kpi-card">
            <div className="kpi-icon primary">
              <span className="material-symbols-outlined">group</span>
            </div>
            <div className="kpi-info">
              <p>Usuários Cadastrados</p>
              <h3>{dashboardData.quantidadeUsuariosCadastrados ?? 0}</h3>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid-details">
        <div className="dashboard-panel">
          <h3>Top Viajantes {isAdmin ? "(Empresa)" : "(Sua Equipe)"}</h3>
          <hr className="card-divider" style={{ marginBottom: "16px" }} />
          {(dashboardData.topColaboradoresViajantes || []).length > 0 ? (
            <ul className="dashboard-list">
              {dashboardData.topColaboradoresViajantes.map((colab, index) => (
                <li key={index} className="list-item">
                  <div className="item-left">
                    <span className="rank-badge">{index + 1}º</span>
                    <strong>{colab.nome}</strong>
                  </div>
                  <div className="item-right">
                    <span className="badge-exigencia obrigatorio">
                      {colab.quantidade} viagens
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-text">Nenhuma viagem registrada.</p>
          )}
        </div>

        {!isAdmin && (
          <div className="dashboard-panel">
            <h3>Próximas Viagens da Equipe</h3>
            <hr className="card-divider" style={{ marginBottom: "16px" }} />
            {(dashboardData.proximasViagensEquipe || []).length > 0 ? (
              <ul className="dashboard-list">
                {dashboardData.proximasViagensEquipe.map((viagem, index) => (
                  <li key={index} className="list-item">
                    <div className="item-left">
                      <span
                        className="material-symbols-outlined"
                        style={{ color: "var(--color-primary)" }}
                      >
                        location_on
                      </span>
                      <div>
                        <strong>{viagem.destino}</strong>
                        <span
                          style={{
                            display: "block",
                            fontSize: "12px",
                            color: "var(--color-gray)",
                          }}
                        >
                          Responsável: {viagem.usuarioResponsavel}
                        </span>
                      </div>
                    </div>
                    <div className="item-right">
                      <span className="item-date">
                        {formatarData(viagem.dataInicio)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-text">Nenhuma viagem agendada próxima.</p>
            )}
          </div>
        )}

        {isAdmin && (
          <div className="dashboard-panel">
            <h3>Top Despesas por Categoria</h3>
            <hr className="card-divider" style={{ marginBottom: "16px" }} />
            {topCategorias.length > 0 ? (
              <div className="bars-container">
                {topCategorias.map((cat, index) => {
                  const percent =
                    (cat.valor / topCategorias[0].valor) * 100;
                  return (
                    <div key={index} className="bar-row">
                      <div className="bar-labels">
                        <span>{cat.categoria}</span>
                        <strong>{formatarMoeda(cat.valor)}</strong>
                      </div>
                      <div className="bar-bg">
                        <div
                          className="bar-fill"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="empty-text">Nenhuma despesa aprovada.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
