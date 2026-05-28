import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./Inicio.css";
import { api, getUserId } from "../../services/api";

const formatarData = (isoStr) => {
  if (!isoStr) return "-";
  const [datePart] = isoStr.split("T");
  const [ano, mes, dia] = datePart.split("-");
  return `${dia}/${mes}/${ano}`;
};

const Inicio = () => {
  const { user } = useContext(AuthContext);
  const userId = getUserId();
  const primeiroNome = (user?.nome || "Usuário").split(" ")[0];

  const [proximaViagem, setProximaViagem] = useState(null);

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

  return (
    <div className="inicio-container">
      <div className="inicio-content-wrapper">
        <header className="inicio-welcome-banner">
          <div className="banner-content">
            <h1>Olá, {primeiroNome}! 👋</h1>
            <p>
              Bem-vindo(a) de volta ao seu painel do Desloca.co. O que vamos
              fazer hoje?
            </p>
          </div>
        </header>

        <h2 className="section-title">Acesso Rápido</h2>

        <div className="atalhos-grid">
          <Link to="/viagens" className="atalho-card">
            <div className="atalho-icon primary">
              <span className="material-symbols-outlined">
                add_location_alt
              </span>
            </div>
            <h3>Nova Viagem</h3>
            <p>Solicite uma nova viagem</p>
          </Link>

          <Link to="/despesas" className="atalho-card">
            <div className="atalho-icon warning">
              <span className="material-symbols-outlined">receipt_long</span>
            </div>
            <h3>Minhas Despesas</h3>
            <p>Envie e gerencie comprovantes</p>
          </Link>

          <Link to="/informacoes" className="atalho-card">
            <div className="atalho-icon info">
              <span className="material-symbols-outlined">menu_book</span>
            </div>
            <h3>Políticas</h3>
            <p>Regras e manuais da empresa</p>
          </Link>
        </div>

        <h2 className="section-title">Em Destaque</h2>

        <div className="dashboard-grid">
          <div className="dash-card proxima-viagem">
            <div className="card-icon-large">
              <span className="material-symbols-outlined">flight_takeoff</span>
            </div>
            <div className="card-info">
              <h3>Sua Próxima Viagem</h3>
              {proximaViagem ? (
                <>
                  <p className="highlight">{proximaViagem.destino}</p>
                  <span className="detail">
                    {formatarData(proximaViagem.dataInicio)} a{" "}
                    {formatarData(proximaViagem.dataFim)} • Status:{" "}
                    <strong style={{ color: "#16a34a" }}>
                      {proximaViagem.status}
                    </strong>
                  </span>
                </>
              ) : (
                <p className="highlight" style={{ color: "var(--color-gray)" }}>
                  Nenhuma viagem marcada
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inicio;
