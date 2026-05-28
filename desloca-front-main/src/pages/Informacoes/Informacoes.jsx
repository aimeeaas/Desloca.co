import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Informacoes.css";
import logo from "../../assets/logo-dark.svg";

const Informacoes = () => {
  const [openItem, setOpenItem] = useState(null);
  const navigate = useNavigate();

  const toggleItem = (item) => {
    if (openItem === item) setOpenItem(null);
    else setOpenItem(item);
  };

  const faqs = [
    {
      pergunta: "Como solicito o reembolso de uma viagem?",
      resposta:
        'Adicione seus gastos na aba "Minhas Despesas" e aguarde a aprovação do seu gestor na aba "Reembolsos"',
    },
    {
      pergunta: "Como sei se meu reembolso foi aprovado?",
      resposta:
        "Você receberá uma notificação por e-mail quando o status do seu reembolso for atualizado.",
    },
    {
      pergunta: "Posso editar ou excluir uma despesa?",
      resposta:
        "Sim, você pode editar ou excluir uma despesa desde que ela ainda não tenha sido enviada para aprovação.",
    },
    {
      pergunta: "Como atualizo minha senha ou telefone?",
      resposta:
        "Você pode atualizar sua senha e telefone na sua página de perfil.",
    },
  ];

  const politicas = [
    {
      titulo: "Passagens Aéreas e Bagagem",
      conteudo:
        "As emissões de voos devem ser solicitadas com no mínimo 15 dias de antecedência. A política cobre apenas passagens em classe econômica. O despacho de bagagem será reembolsado apenas para viagens com duração superior a 3 dias úteis.",
    },
    {
      titulo: "Limites de Alimentação (Diárias)",
      conteudo:
        "O limite diário para gastos com alimentação é de R$ 90,00 para almoço e jantar. O reembolso está condicionado à apresentação da nota fiscal com o CNPJ da empresa.",
    },
    {
      titulo: "Hospedagem e Extras",
      conteudo:
        "As reservas devem seguir o teto máximo de R$ 350,00 por diária. O café da manhã deve estar preferencialmente incluso na tarifa.",
    },
    {
      titulo: "Transporte Terrestre (Uber/Táxi)",
      conteudo:
        "Para deslocamentos urbanos, deve-se priorizar o uso de aplicativos de transporte na categoria básica (UberX ou 99Pop).",
    },
  ];

  return (
    <div className="container">
      <div className="header-top">
        <button className="back-button" onClick={() => navigate(-1)}>
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <img src={logo} alt="logo desloca.co" className="logo-center" />
        {/* essa div vazia serve para equilibrar o flexbox e a logo ficar perfeitamente no meio */}
        <div style={{ width: "40px" }}></div>
      </div>

      <div className="informacoes-page">
        <h1>Informações</h1>
        <p className="description">
          O Desloca.co é a sua plataforma centralizada para simplificar o
          planejamento e a gestão de viagens corporativas.
        </p>
        <p className="version">
          Versão do sistema: v1.0.0
          <br />
          e-mail suporte: suporte@desloca.co
        </p>

        {/* linha */}
        <hr className="divider" />

        <section className="faq-section">
          <h2>Perguntas frequentes</h2>
          <div className="accordion-list">
            {faqs.map((item, index) => {
              // par é cinza, ímpar é azul escuro
              const isEven = index % 2 === 0;
              const themeClass = isEven ? "theme-light" : "theme-dark";
              const isOpen = openItem === `faq-${index}`;

              return (
                <div
                  key={index}
                  className={`accordion-item ${themeClass} ${isOpen ? "open" : ""}`}
                  onClick={() => toggleItem(`faq-${index}`)}
                >
                  <div className="accordion-header">
                    <h3>• {item.pergunta}</h3>
                    <span className="material-symbols-outlined">
                      {isOpen ? "arrow_drop_up" : "arrow_drop_down"}
                    </span>
                  </div>
                  <div className="accordion-content">
                    <p>{item.resposta}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <hr className="divider" />

        <section className="politicas-section">
          <h2>Políticas da Empresa</h2>
          <div className="accordion-list">
            {politicas.map((item, index) => {
              const isEven = index % 2 === 0;
              const themeClass = isEven ? "theme-light" : "theme-dark";
              const isOpen = openItem === `politica-${index}`;

              return (
                <div
                  key={index}
                  className={`accordion-item ${themeClass} ${isOpen ? "open" : ""}`}
                  onClick={() => toggleItem(`politica-${index}`)}
                >
                  <div className="accordion-header">
                    <h3>• {item.titulo}</h3>
                    <span className="material-symbols-outlined">
                      {isOpen ? "arrow_drop_up" : "arrow_drop_down"}
                    </span>
                  </div>
                  <div className="accordion-content">
                    <p>{item.conteudo}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Informacoes;
